/* Stateless random streams. A reroll or a long battle cannot alter later forks. */
const Six = (() => {
  'use strict';
  const range = n => Array.from({length:n}, (_,i)=>i);
  const family = id => id % 6;
  const form = id => Math.floor(id/6);
  const bars = [
    [7,0,0], [1,6,0], [3,0,2], [2,0,0], [0,1,3], [1,2,0]
  ];
  function pick(salt, n) {
    let x = 2166136261;
    for (const char of salt) x = Math.imul(x ^ char.charCodeAt(0), 16777619);
    x ^= x>>>16; x = Math.imul(x,0x7feb352d);
    x ^= x>>>15; x = Math.imul(x,0x846ca68b);
    return ((x ^ (x>>>16))>>>0)%n;
  }
  // attack, brace, charge, pierce, thorns, wound, fog (one reroll)
  const patterns = [
    [0,1,0,2], [1,0,3,0], [2,0,4,0],
    [4,1,2,0], [3,5,0,1], [6,1,3,2],
    [1,2,0,4], [6,5,3,2,4], [4,2,6,3,5,1]
  ];
  function intent(s, turn = s.turn) {
    const pattern = patterns[s.foe];
    const kind = pattern[(turn-1)%pattern.length];
    const rage = Math.max(0,turn-4)*6;
    const base = 5 + s.stage + (s.elite ? 2 : 0) + rage;
    const attack = Math.round(base*[1,.64,1.62,.69,.68,.94,.95][kind]);
    return {kind,attack,guard:kind===1?Math.ceil(base*.65):0,rage};
  }
  function route(s, stage, side) {
    const stream = s.seed+'/'+stage;
    const boss = stage%3===0;
    const elite = !boss && side===1;
    const foe = boss ? 6+((stage/3-1)%3) : stage===1 ? 0 : (pick(stream,6)+side*(1+pick(stream+'f',5)))%6;
    const bias = (pick(stream+'b',6)+side*3)%6;
    const hp = (14+stage*5+(boss?stage*3+5:0)+(elite?8:0))+Math.max(0,stage-9)*4;
    return {foe,stage,elite,bias,enemy:hp,maxEnemy:hp,side};
  }
  function roll(s) {
    s.dice = s.dice.map((i,k)=>s.held[k]?i:pick([s.seed,s.stage,s.side,s.turn,s.used,k].join('/'),6));
  }
  function begin(s,bonus=0) {
    s.held = [false,false,false];
    s.flipped = false;
    s.used = 0;
    s.rolls = (intent(s).kind===6?1:2)+bonus;
    roll(s);
  }
  function enter(s,way) {
    Object.assign(s,way,{phase:'battle',turn:1,last:null});
    s.path.push(way.foe);
    begin(s);
    if (s.stage===1) s.dice=[0,1,3];
  }
  function create(seed,mode=0) {
    const s={seed,mode,hp:40,max:40,deck:range(6),bag:[],relics:[],dice:[0,0,0],
      wins:0,turns:0,damage:0,best:0,blocked:0,healed:0,path:[],log:[],loot:[]};
    enter(s,route(s,1,0));
    return s;
  }
  function hold(s,k) {
    if(s.phase!=='battle'||!Number.isInteger(k)||k<0||k>2) return false;
    s.held[k]=!s.held[k];
    return true;
  }
  function reroll(s) {
    if(s.phase!=='battle'||s.rolls<=0||s.held.every(Boolean)) return false;
    s.used++;
    s.rolls--;
    roll(s);
    return true;
  }
  // A deterministic reroll. Opposite slots always sum to five (zero-based),
  // so the forge changes both the current face and what its partner can become.
  function previewFlip(s,k) {
    if(s.phase!=='battle'||s.flipped||s.rolls<=0||!Number.isInteger(k)||k<0||k>2)return null;
    const dice=s.dice.slice(),held=s.held.slice();
    dice[k]=5-dice[k];held[k]=true;
    return {...s,dice,held,rolls:s.rolls-1,used:s.used+1,flipped:true};
  }
  function flip(s,k) {
    const result=previewFlip(s,k);
    if(!result)return false;
    Object.assign(s,result);
    return true;
  }
  function forecast(s) {
    const e=intent(s);
    const faces=s.dice.map(k=>s.deck[k]);
    const f=faces.map(family);
    const types=new Set(f);
    const combo=types.size;
    const edge=f.filter(k=>k===0||k===2||k===3).length;
    let hit=[0,10,5,0][combo], block=combo===3?2:0, heal=0, drain=0;
    const active=[];
    for(const id of faces){
      const k=family(id), [a,b,h]=bars[k];
      hit+=a; block+=b;
      if(k===2) drain+=h; else heal+=h;
      if(k===3) hit+=2*edge;
      if(k===5) hit+=Math.min(4,s.used*2);
      switch(form(id)){
        case 1: hit+=3; break;
        case 2: block+=4; break;
        case 3: heal+=2; break;
        case 4: if(!s.used) hit+=7; break;
        case 5: hit+=2*s.used; break;
        case 6: if(combo<3) hit+=5; break;
        case 7: if(combo===3) hit+=5; break;
        case 8: if(2*s.hp<=s.max) hit+=7; break;
        case 9: if(e.attack>=10) block+=6; break;
        case 10: if(s.turn>=3){hit+=4; block+=4} break;
      }
    }
    for (const id of s.relics) {
      if(!types.has(family(id)))continue;
      switch(form(id)){
        case 0: hit+=2; break;
        case 1: block+=3; break;
        case 2: heal+=1; break;
        case 3: if(s.turn!==1)continue; hit+=6; break;
        case 4: if(s.used<2)continue; hit+=3; block++; break;
        case 5: if(combo!==3)continue; hit+=2; heal+=2;break;
      }
      active.push(id);
    }
    const dealt=Math.max(0,hit-e.guard);
    const kill=dealt>=s.enemy;
    const gain=e.kind===5?0:Math.min(5,s.max-s.hp,heal+Math.min(dealt,drain));
    const prevented=kill||e.kind===3?0:Math.min(block,e.attack);
    const spikes=!kill&&e.kind===4&&dealt>0?4:0;
    const taken=kill?0:e.attack-prevented+spikes;
    return {hit,block,heal,drain,active,combo,dealt,kill,gain,prevented,taken,spikes,
      left:Math.max(0,s.hp+gain-taken),bonus:types.has(5)?1:0,kind:e.kind,attack:e.attack};
  }
  function draw(s,relic) {
    const exclude = relic ? s.relics : s.bag.concat(s.deck);
    const pool=range(relic?36:60).map(i=>relic?i:i+6).filter(id=>!exclude.includes(id));
    const loot=[];
    for(let i=0;i<3&&pool.length;i++){
      const preferred=pool.filter(id=>i===0?family(id)===s.bias:!loot.some(k=>family(k)===family(id)));
      const from=preferred.length?preferred:pool;
      const id=from[pick([s.seed,s.stage,s.side,relic,i].join(':'),from.length)];
      loot.push(id);
      pool.splice(pool.indexOf(id),1);
    }
    return loot;
  }
  function play(s) {
    if(s.phase!=='battle')return false;
    const p=forecast(s);
    s.hp=p.left;
    s.enemy=Math.max(0,s.enemy-p.dealt);
    s.turns++; s.damage+=p.dealt; s.blocked+=p.prevented; s.healed+=p.gain;
    s.best=Math.max(s.best,p.dealt);
    s.last={...p,stage:s.stage,turn:s.turn,faces:s.dice.map(i=>s.deck[i])};
    s.log.unshift(s.last);
    s.log.length=Math.min(s.log.length,15);
    if(!s.hp) s.phase='loss';
    else if(p.kill){
      s.wins++;
      if(s.mode!==2&&s.stage===9) s.phase='win';
      else {
        s.pending=s.elite||s.stage%3===0;
        s.rest=s.stage%3===0?9:s.elite?2:4;
        s.rest=Math.min(s.max-s.hp,s.rest);
        s.hp+=s.rest;
        s.phase='face';
        s.loot=draw(s,false);
      }
    }else{
      s.turn++;
      begin(s,p.bonus);
    }
    return true;
  }
  function take(s,i) {
    if(!['face','relic'].includes(s.phase)||(!Number.isInteger(i)||i< -1||i>=s.loot.length))return false;
    const relic=s.phase==='relic';
    if(i===-1) s.hp=Math.min(s.max,s.hp+9);
    else if(relic) s.relics.push(s.loot[i]);
    else s.bag.unshift(s.loot[i]);
    if(!relic&&s.pending){
      s.phase='relic';
      s.loot=draw(s,true);
    }else {
      s.phase='forge';
      s.loot=[];
    }
    return true;
  }
  function swap(s,i,j) {
    if(s.phase!=='forge'||!Number.isInteger(i)||!Number.isInteger(j)||s.deck[i]===undefined||s.bag[j]===undefined)return false;
    [s.deck[i],s.bag[j]]=[s.bag[j],s.deck[i]];
    return true;
  }
  function next(s,side) {
    if(s.phase!=='forge'||(side!==0&&side!==1)||((s.stage+1)%3===0&&side!==0))return false;
    enter(s,route(s,s.stage+1,side));
    return true;
  }
  function valid(s) {
    if(!s||!Number.isSafeInteger(s.seed)||![0,1,2].includes(s.mode)||!['win','loss','battle','face','relic','forge'].includes(s.phase))return false;
    if(![s.hp,s.stage,s.turn,s.turns,s.enemy,s.rolls,s.used,s.wins,s.foe,s.maxEnemy,s.damage,s.best,s.blocked,s.healed].every(n=>Number.isSafeInteger(n)&&n>=0))return false;
    const ids=(list,n)=>Array.isArray(list)&&list.every(x=>Number.isInteger(x)&&x>=0&&x<n);
    const validLog=p=>p&&ids(p.faces,66)&&p.faces.length===3&&ids(p.active,36)&&
      ['kind','stage','turn','combo','dealt','taken','gain','prevented'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0);
    if(!Number.isSafeInteger(s.bias)||s.bias<0||s.bias>5||s.turn<1||s.stage<1)return false;
    if(['face','relic'].includes(s.phase)&&(!Number.isSafeInteger(s.rest)||!validLog(s.last)))return false;
    if(s.phase==='battle'&&(!s.hp||!s.enemy))return false;
    if(s.flipped!==undefined&&(typeof s.flipped!=='boolean'||(s.flipped&&!s.used)))return false;
    return s.max===40&&s.hp<=40&&s.stage>=1&&s.turn>=1&&s.foe<9&&s.rolls+s.used<=3&&
      ids(s.deck,66)&&s.deck.length===6&&ids(s.bag,66)&&ids(s.relics,36)&&ids(s.dice,6)&&s.dice.length===3&&ids(s.path,9)&&
      ids(s.loot,s.phase==='relic'?36:66)&&Array.isArray(s.held)&&s.held.length===3&&Array.isArray(s.log)&&
      s.log.every(validLog)&&(!s.last||validLog(s.last));
  }
  return {create,hold,reroll,previewFlip,flip,forecast,play,route,next,take,swap,range,form,family,intent,bars,valid};
})();
if(typeof module==='object')module.exports=Six;
