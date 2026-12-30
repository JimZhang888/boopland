/* Paper Spire: deterministic, DOM-free rules shared by the browser and Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaperSpire = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const STATUS = Object.freeze(['poison', 'weak', 'vulnerable', 'strength', 'dex', 'regen', 'ward']);
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const integer = (n,min=0,max=1e7) => Number.isInteger(n)&&n>=min&&n<=max;
  // Never coerce save data into property keys. In particular, ['strike'] is not an ID.
  const ownsKey = (table,key) => typeof key === 'string' && Object.hasOwn(table,key);
  const enumTable = values => Object.freeze(Object.assign(Object.create(null),Object.fromEntries(values.map(key=>[key,true]))));
  const C = (id, cost, type, target, effects, exhaust = false) => ({ id, cost, type, target, effects, exhaust });
  // Effect tuples: [rule, normal, upgraded]. Effects resolve from left to right.
  const CARDS = [
    C('strike',1,'attack','enemy',[['damage',7,10]]),
    C('fold',1,'skill','self',[['block',6,9]]),
    C('nib',2,'attack','enemy',[['damage',12,16],['weak',2,3]]),
    C('spark',0,'skill','self',[['energy',1,1],['draw',1,2]],true),
    C('crease',1,'attack','enemy',[['damage',5,8],['block',5,7]]),
    C('flurry',1,'attack','enemy',[['damage',3,4],['damage',3,4],['damage',3,4]]),
    C('needle',2,'attack','enemy',[['pierce',17,23]]),
    C('ink',1,'skill','enemy',[['poison',5,8]]),
    C('wash',1,'skill','self',[['cleanse',1,1],['block',6,10]]),
    C('mend',1,'skill','self',[['heal',5,8]],true),
    C('bookmark',1,'skill','self',[['draw',3,4]]),
    C('focus',1,'power','self',[['strength',2,3]],true),
    C('wax',1,'skill','self',[['block',10,14]]),
    C('echo',2,'attack','all',[['damage',11,15]]),
    C('ribbon',0,'skill','self',[['block',5,8]],true),
    C('gambit',0,'attack','enemy',[['damage',7,11],['hurt',2,2]]),
    C('study',1,'skill','self',[['block',3,5],['draw',2,3]]),
    C('unfold',2,'skill','self',[['energy',3,4],['draw',1,2]],true),
    C('canopy',2,'skill','self',[['block',16,21],['ward',1,1]]),
    C('quill',1,'attack','enemy',[['damage',8,11],['draw',1,1]]),
    C('stitch',1,'skill','self',[['block',5,8],['regen',3,4]],true),
    C('blot',2,'skill','enemy',[['poison',9,13],['weak',1,2]]),
    C('scissors',2,'attack','enemy',[['damage',13,18],['vulnerable',2,3]]),
    C('lantern',1,'power','self',[['strength',1,2],['dex',1,2]],true),
    C('dust',0,'skill','all',[['weak',1,2]],true),
    C('ram',1,'attack','enemy',[['bash',3,7]]),
    C('mirror',1,'skill','self',[['block',8,12],['ward',1,1]],true),
    C('storm',2,'skill','all',[['poison',6,9]]),
    C('shelter',2,'skill','self',[['block',20,26]],true),
    C('rewind',0,'skill','self',[['draw',2,3]],true),
    C('etch',1,'attack','enemy',[['damage',6,9],['vulnerable',1,2]]),
    C('flourish',2,'attack','enemy',[['damage',18,24],['draw',1,2]]),
    C('comet',3,'attack','enemy',[['damage',30,40]],true),
    C('bind',1,'skill','enemy',[['weak',3,4],['poison',2,4]]),
    C('chorus',2,'power','self',[['dex',3,4],['draw',1,2]],true),
    C('anchor',1,'skill','self',[['block',7,10],['strength',1,2]],true)
  ];
  for(const card of CARDS){card.effects.forEach(Object.freeze);Object.freeze(card.effects);Object.freeze(card);}
  Object.freeze(CARDS);
  const CARD = Object.freeze(Object.assign(Object.create(null),Object.fromEntries(CARDS.map(c => [c.id,c]))));
  const getCard = id => ownsKey(CARD,id)?CARD[id]:null;
  const cardDefinition = card => record(card)&&Object.hasOwn(card,'id')&&typeof card.up==='boolean'?getCard(card.id):null;
  const validCard = card => !!cardDefinition(card)&&Object.hasOwn(card,'uid')&&integer(card.uid,1);
  const RELICS = Object.freeze(['compass','teacup','clip','lens','thimble','inkstone','bell','thread','purse','leaf','seal','key']);
  const ENEMIES = Object.freeze(['moth','crab','knight','rook','weaver','wisp']);
  const RELIC = enumTable(RELICS), ENEMY = enumTable([...ENEMIES,'boss0','boss1','boss2']);
  const PHASE = enumTable(['map','battle','camp','event','shop','reward','won','lost']);
  const NODE = enumTable(['combat','elite','camp','shop','event']), FIGHT = enumTable(['combat','elite','boss']);
  const ACTION = enumTable(['enter','play','endTurn','reward','rest','upgrade','buy','remove','event','leave']);
  const STATUS_KEY = enumTable(STATUS);
  const validStatuses = value => record(value)&&STATUS.every(k=>Object.hasOwn(value,k)&&integer(value[k],0,999));
  const zeroStatus = () => Object.fromEntries(STATUS.map(k => [k,0]));
  const clone = x => JSON.parse(JSON.stringify(x));
  function hash(text) { let h=2166136261; for (let i=0;i<text.length;i++) h=Math.imul(h^text.charCodeAt(i),16777619); return h>>>0; }
  function rand(s) { let x=s.rng; x^=x<<13; x^=x>>>17; x^=x<<5; s.rng=x>>>0; return s.rng/4294967296; }
  function shuffle(s,items) { const a=items.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
  function sample(s,a) { return a[Math.floor(rand(s)*a.length)]; }
  function addCard(s,id,up=false) { if(!getCard(id)||typeof up!=='boolean')return null;const c={uid:s.nextUid++,id,up};s.deck.push(c);return c; }
  function has(s,id) { return ownsKey(RELIC,id)&&s.relics.includes(id); }
  function heal(s,n) {s.player.hp=Math.min(s.player.maxHp,s.player.hp+n);}
  function addRelic(s,id) {
    if(!ownsKey(RELIC,id))return null;
    if(has(s,id)){s.player.gold+=30;return null;}
    s.relics.push(id);
    if(id==='thread'){s.player.maxHp+=10;heal(s,10);}
    return id;
  }
  function relicReward(s) {const id=sample(s,RELICS.filter(r=>!has(s,r)));if(id===undefined){s.player.gold+=30;return null;}return addRelic(s,id);}
  function makeMap(s) {
    const sets=[['combat','combat','combat'],['event','combat','shop'],['combat','elite','combat'],['camp','camp','camp'],['shop','combat','event'],['elite','combat','elite'],['camp','event','camp']];
    return sets.map((row,r)=>shuffle(s,row).map((type,lane)=>({row:r,lane,type}))).concat([[{row:7,lane:1,type:'boss'}]]);
  }
  function createGame(seed='PAPER') {
    const seedText=String(seed).slice(0,40)||'PAPER';
    const s={version:VERSION,seed:seedText,rng:hash(seedText)||1,nextUid:1,act:0,row:-1,lane:1,phase:'map',maps:[],history:[],deck:[],relics:['compass'],player:{hp:88,maxHp:88,gold:65,block:0,energy:0,status:zeroStatus()},battle:null,reward:null,shop:null,event:null,stats:{battles:0,turns:0,played:0,elites:0,bosses:0},last:null};
    for(let i=0;i<3;i++)s.maps.push(makeMap(s));
    for(let i=0;i<5;i++)addCard(s,'strike');
    for(let i=0;i<4;i++)addCard(s,'fold');
    addCard(s,'nib');addCard(s,'quill');
    return s;
  }
  function legalNodes(s) {
    if(s.phase!=='map')return [];
    return s.maps[s.act][s.row+1].filter(n=>s.row<0||n.type==='boss'||Math.abs(n.lane-s.lane)<=1);
  }
  function statusDamage(base,source,target) {return Math.max(0,Math.floor((base+source.status.strength)*(source.status.weak?0.75:1)*(target.status.vulnerable?1.5:1)));}
  function damage(target,n,pierce=false) {
    const absorbed=pierce?0:Math.min(target.block,n);target.block-=absorbed;target.hp=Math.max(0,target.hp-(n-absorbed));return n-absorbed;
  }
  function plan(s,e) {
    if(!record(e)||!ownsKey(ENEMY,e.key))return null;
    const a=s.act, k=e.step%3, power=a*2+Math.floor(s.row/3), boss=e.key.startsWith('boss');
    if(boss){
      if(a===0)return [{damage:11,hits:1,block:7},{damage:6,hits:2,weak:1},{damage:17,hits:1}][k];
      if(a===1)return [{damage:14,hits:1,poison:3},{damage:7,hits:2,block:10},{damage:21,hits:1,weak:1}][k];
      return [{damage:8,hits:3},{damage:15,hits:1,block:14,weak:2},{damage:25,hits:1,poison:2}][k];
    }
    const base=5+power+(e.elite?3:0);
    if(e.key==='moth')return [{damage:base,hits:1},{damage:base-2,hits:2},{damage:0,hits:0,poison:3+a}][k];
    if(e.key==='crab')return [{damage:base-1,hits:1,block:6+a*2},{damage:base+3,hits:1},{damage:base,hits:1,block:8}][k];
    if(e.key==='knight')return [{damage:base+2,hits:1},{damage:0,hits:0,strength:2,block:6},{damage:base+4,hits:1}][k];
    if(e.key==='rook')return [{damage:base,hits:1,weak:1},{damage:base+3,hits:1},{damage:base-2,hits:2}][k];
    if(e.key==='weaver')return [{damage:base-1,hits:1,poison:2},{damage:base,hits:1,block:5},{damage:base+2,hits:1}][k];
    return [{damage:base-2,hits:2},{damage:0,hits:0,weak:2,block:7},{damage:base+3,hits:1}][k];
  }
  function draw(s,n) {
    const b=s.battle;
    for(let i=0;i<n && b.hand.length<10;i++){
      if(!b.draw.length){if(!b.discard.length)break;b.draw=shuffle(s,b.discard);b.discard=[];}
      b.hand.push(b.draw.pop());
    }
  }
  function startTurn(s) {
    const p=s.player,b=s.battle;
    b.turn++;s.stats.turns++;b.turnPlays=0;b.attacksPlayed=0;
    if(p.status.ward>0)p.status.ward--;else p.block=0;
    if(p.status.regen){heal(s,p.status.regen);p.status.regen--;}
    if(p.status.poison){damage(p,p.status.poison,true);p.status.poison--;}
    if(p.hp<=0){s.phase='lost';s.last='poison';return;}
    p.energy=3+(has(s,'clip')&&b.turn===1?1:0)+(has(s,'key')&&b.turn>=3?1:0);
    if(has(s,'compass'))p.block+=2;
    if(has(s,'seal')&&b.turn===1)p.block+=8;
    // A folded card occupies a normal opening-hand slot.
    draw(s,5+(has(s,'lens')?1:0)-b.hand.length);
  }
  function beginBattle(s,type) {
    s.phase='battle';const p=s.player;
    p.block=0;p.status=zeroStatus();
    if(has(s,'inkstone'))p.status.strength++;
    if(has(s,'thimble'))p.status.dex++;
    if(has(s,'leaf'))p.status.regen=3;
    const elite=type==='elite',boss=type==='boss';
    const count=boss||elite||s.row===0?1:(rand(s)<0.4?2:1);
    const enemies=[];
    for(let i=0;i<count;i++) {
      const key=boss?'boss'+s.act:sample(s,ENEMIES);
      let hp=boss?[100,144,190][s.act]:elite?61+s.act*23:29+s.act*13+s.row*2;
      if(count===2)hp=Math.floor(hp*0.62);
      const e={key,hp,maxHp:hp,block:0,status:zeroStatus(),step:boss?0:Math.floor(rand(s)*3),elite,intent:null};
      e.intent=plan(s,e);enemies.push(e);
    }
    s.battle={type,turn:0,draw:shuffle(s,s.deck.map(c=>c.uid)),hand:[],discard:[],exhaust:[],enemies,turnPlays:0,attacksPlayed:0};
    startTurn(s);
  }
  function victory(s) {
    if(s.player.hp<=0){s.phase='lost';s.last='defeat';return true;}
    if(s.battle.enemies.some(e=>e.hp>0))return false;
    const type=s.battle.type;
    s.stats.battles++;if(type==='elite')s.stats.elites++;if(type==='boss')s.stats.bosses++;
    const previousGold=s.player.gold,gold=(type==='boss'?45:type==='elite'?30:18)+Math.floor(rand(s)*8)+(has(s,'purse')?15:0);
    s.player.gold+=gold;if(has(s,'teacup'))heal(s,4);
    const relic=type==='elite'||type==='boss'?relicReward(s):null;
    s.reward={cards:shuffle(s,CARDS.filter(c=>!['strike','fold'].includes(c.id)).map(c=>c.id)).slice(0,3),gold:s.player.gold-previousGold,relic,boss:type==='boss'};
    s.phase='reward';s.last='victory';return true;
  }
  function cardValue(card,effect) {return effect[card.up?2:1];}
  function cardDamage(s,card,target) {
    const def=cardDefinition(card);if(!def)return 0;
    let first=has(s,'bell')&&s.battle.attacksPlayed===0?3:0;
    return def.effects.reduce((sum,ef)=>{
      if(!['damage','pierce','bash'].includes(ef[0]))return sum;
      let base=cardValue(card,ef)+(ef[0]==='bash'?s.player.block:0)+first;first=0;
      return sum+statusDamage(base,s.player,target);
    },0);
  }
  function previewCard(s,card,target=0) {
    const def=cardDefinition(card);if(!def)return [];
    let bell=def.type==='attack'&&has(s,'bell')&&s.battle.attacksPlayed===0?3:0;
    return def.effects.map(ef=>{
      const kind=ef[0],n=cardValue(card,ef);
      if(['damage','pierce','bash'].includes(kind)){
        const targets=def.target==='all'?s.battle.enemies.filter(e=>e.hp>0):[s.battle.enemies[target]];
        const values=targets.filter(Boolean).map(e=>statusDamage(n+(kind==='bash'?s.player.block:0)+bell,s.player,e));bell=0;
        return [kind==='bash'?'damage':kind,values.join(' / ')];
      }
      return [kind,n+(kind==='block'?s.player.status.dex:0)];
    });
  }
  function canPlay(s,uid,target=0) {
    if(!record(s)||s.phase!=='battle')return 'phase';
    if(!integer(uid,1)||!Array.isArray(s.deck)||!record(s.battle)||!Array.isArray(s.battle.hand))return 'card';
    const card=s.deck.find(c=>record(c)&&c.uid===uid);
    if(!validCard(card)||!s.battle.hand.includes(uid))return 'card';
    const def=getCard(card.id);
    if(!record(s.player)||!integer(s.player.energy)||s.player.energy<def.cost)return 'energy';
    if(!Array.isArray(s.battle.enemies)||!integer(target,0,s.battle.enemies.length-1))return 'target';
    if(def.target==='enemy'&&(!record(s.battle.enemies[target])||!ownsKey(ENEMY,s.battle.enemies[target].key)||!integer(s.battle.enemies[target].hp,1)))return 'target';
    return null;
  }
  function play(s,uid,target) {
    const error=canPlay(s,uid,target);if(error)return error;
    const b=s.battle,p=s.player,c=s.deck.find(x=>record(x)&&x.uid===uid),d=getCard(c.id);
    p.energy-=d.cost;b.hand.splice(b.hand.indexOf(uid),1);b.turnPlays++;s.stats.played++;
    let bell=d.type==='attack'&&has(s,'bell')&&b.attacksPlayed===0?3:0;
    const targets=d.target==='all'?b.enemies:[b.enemies[target]];
    for(const ef of d.effects){
      const kind=ef[0],n=cardValue(c,ef);
      if(['damage','pierce','bash'].includes(kind)){
        for(const e of targets.filter(e=>e&&e.hp>0))damage(e,statusDamage(n+(kind==='bash'?p.block:0)+bell,p,e),kind==='pierce');
        bell=0;
      } else if(['weak','vulnerable','poison'].includes(kind)) {
        for(const e of targets.filter(e=>e&&e.hp>0))e.status[kind]=Math.min(99,e.status[kind]+n);
      } else if(kind==='block')p.block+=n+p.status.dex;
      else if(kind==='draw')draw(s,n);
      else if(kind==='energy')p.energy+=n;
      else if(kind==='heal')heal(s,n);
      else if(kind==='hurt')damage(p,n,true);
      else if(kind==='cleanse'){p.status.poison=0;p.status.weak=0;p.status.vulnerable=0;}
      else if(ownsKey(STATUS_KEY,kind))p.status[kind]=Math.min(99,p.status[kind]+n);
    }
    if(d.type==='attack')b.attacksPlayed++;
    (d.exhaust?b.exhaust:b.discard).push(uid);
    victory(s);return null;
  }
  // Preview the next enemy action after the player's end-of-turn durations expire.
  function intentDamage(s,e) {return statusDamage(e.intent.damage,e,{status:{...s.player.status,vulnerable:Math.max(0,s.player.status.vulnerable-1)}});}
  function endTurn(s,keep) {
    const b=s.battle,p=s.player;
    if(keep!==undefined)p.energy--;
    b.discard.push(...b.hand.filter(uid=>uid!==keep));
    b.hand=keep===undefined?[]:[keep];
    for(const k of ['weak','vulnerable'])p.status[k]=Math.max(0,p.status[k]-1);
    for(const e of b.enemies){
      if(e.hp<=0)continue;e.block=0;
      if(e.status.poison){damage(e,e.status.poison,true);e.status.poison--;}
      if(e.hp<=0)continue;
      const i=e.intent;
      for(let hit=0;hit<i.hits;hit++)damage(p,statusDamage(i.damage,e,p));
      e.block+=i.block||0;e.status.strength+=i.strength||0;
      p.status.weak=Math.min(99,p.status.weak+(i.weak||0));
      p.status.poison=Math.min(99,p.status.poison+(i.poison||0));
      for(const k of ['weak','vulnerable'])e.status[k]=Math.max(0,e.status[k]-1);
      e.step++;e.intent=plan(s,e);
      if(p.hp<=0){s.phase='lost';s.last='defeat';return;}
    }
    if(!victory(s))startTurn(s);
  }
  function finishNode(s) {s.phase='map';s.battle=null;s.shop=null;s.event=null;s.reward=null;s.player.block=0;s.player.energy=0;s.player.status=zeroStatus();}
  function enter(s,lane) {
    const node=legalNodes(s).find(n=>n.lane===lane);if(!node)return 'route';
    s.row=node.row;s.lane=node.lane;s.history.push({act:s.act,row:s.row,lane:s.lane,type:node.type});s.last=null;
    if(ownsKey(FIGHT,node.type))beginBattle(s,node.type);
    else if(node.type==='camp')s.phase='camp';
    else if(node.type==='shop'){
      s.phase='shop';s.shop={cards:shuffle(s,CARDS.filter(c=>!['strike','fold'].includes(c.id)).map(c=>c.id)).slice(0,3).map((id,i)=>({id,cost:45+i*12,sold:false})),relic:sample(s,RELICS.filter(r=>!has(s,r)))||null,relicSold:false,removed:false};
    } else {s.phase='event';s.event={id:Math.floor(rand(s)*4)};}
    return null;
  }
  function dispatch(s,a) {
    if(!record(s)||!record(a)||!Object.hasOwn(a,'type')||!ownsKey(ACTION,a.type)||!Array.isArray(s.deck))return {ok:false,error:'action'};
    let err=null;
    const card=integer(a.uid,1)?s.deck.find(c=>validCard(c)&&c.uid===a.uid):null;
    if(a.type==='enter')err=s.phase==='map'?enter(s,a.lane):'phase';
    else if(a.type==='play')err=play(s,a.uid,a.target??0);
    else if(a.type==='endTurn'){
      if(s.phase!=='battle')err='phase';
      else if(!Object.hasOwn(a,'keep'))endTurn(s);
      else if(!integer(a.keep,1)||!s.battle.hand.includes(a.keep))err='card';
      else if(s.player.energy<1)err='energy';
      else endTurn(s,a.keep);
    }
    else if(a.type==='reward'){
      if(s.phase!=='reward')err='phase';
      else if(a.index!==-1&&(!record(s.reward)||!Array.isArray(s.reward.cards)||!integer(a.index,0,s.reward.cards.length-1)||!getCard(s.reward.cards[a.index])))err='choice';
      else {
        if(a.index>=0)addCard(s,s.reward.cards[a.index]);
        const boss=s.reward.boss;finishNode(s);
        if(boss){if(s.act===2)s.phase='won';else {heal(s,Math.ceil(s.player.maxHp*0.30));s.act++;s.row=-1;s.lane=1;}}
      }
    } else if(a.type==='rest') {
      if(s.phase!=='camp')err='phase';else{heal(s,Math.ceil(s.player.maxHp*.32));finishNode(s);}
    } else if(a.type==='upgrade') {
      if(s.phase!=='camp')err='phase';else if(!card||card.up)err='card';else{card.up=true;finishNode(s);}
    } else if(a.type==='buy') {
      if(s.phase!=='shop')err='phase';
      else if(!record(s.shop))err='sold';
      else if(a.kind==='relic') {
        if(s.shop.relicSold||!ownsKey(RELIC,s.shop.relic))err='sold';else if(s.player.gold<85)err='gold';else{s.player.gold-=85;addRelic(s,s.shop.relic);s.shop.relicSold=true;}
      } else if(a.kind===undefined||a.kind==='card') {
        const item=Array.isArray(s.shop.cards)&&integer(a.index,0,s.shop.cards.length-1)?s.shop.cards[a.index]:null;
        if(!record(item)||!getCard(item.id)||!integer(item.cost)||item.sold)err='sold';else if(s.player.gold<item.cost)err='gold';else{s.player.gold-=item.cost;addCard(s,item.id);item.sold=true;}
      } else err='action';
    } else if(a.type==='remove') {
      if(s.phase!=='shop')err='phase';else if(s.shop.removed)err='sold';else if(!card||s.deck.length<=5)err='card';else if(s.player.gold<50)err='gold';else{s.player.gold-=50;s.deck=s.deck.filter(c=>c.uid!==a.uid);s.shop.removed=true;}
    } else if(a.type==='event') {
      if(s.phase!=='event')err='phase';else if(![0,1].includes(a.choice))err='choice';
      else if(s.event.id===1&&a.choice===0&&(!card||s.deck.length<=5))err='card';
      else if(s.event.id===2&&a.choice===0&&s.player.hp<=10)err='health';
      else if(s.event.id===3&&a.choice===1&&s.player.hp<=8)err='health';
      else {
        const id=s.event.id;
        if(id===0){if(a.choice===0)heal(s,14);else s.player.gold+=45;}
        if(id===1){if(a.choice===0)s.deck=s.deck.filter(c=>c.uid!==a.uid);else addCard(s,sample(s,CARDS.slice(3)).id,true);}
        if(id===2){if(a.choice===0){s.player.hp-=10;relicReward(s);}else heal(s,8);}
        if(id===3){if(a.choice===0){s.player.maxHp+=8;heal(s,8);}else{s.player.gold+=65;s.player.hp-=8;}}
        finishNode(s);
      }
    } else if(a.type==='leave'){if(s.phase!=='shop')err='phase';else finishNode(s);}
    else err='action';
    return err?{ok:false,error:err}:{ok:true};
  }
  function validate(s) {
    const int=integer,statuses=validStatuses;
    if(!record(s)||s.version!==VERSION||typeof s.seed!=='string'||s.seed.length>40||!int(s.rng,1,4294967295)||!int(s.act,0,2)||!int(s.row,-1,7)||!int(s.lane,0,2)||!int(s.nextUid,1))return false;
    if(!ownsKey(PHASE,s.phase))return false;
    const p=s.player;if(!record(p)||!int(p.maxHp,1,999)||!int(p.hp,0,p.maxHp)||!int(p.gold)||!int(p.block)||!int(p.energy)||!statuses(p.status))return false;
    if(!Array.isArray(s.deck)||s.deck.length<5||s.deck.length>300||s.deck.some(c=>!validCard(c)||!int(c.uid,1,s.nextUid-1))||new Set(s.deck.map(c=>c.uid)).size!==s.deck.length)return false;
    if(!Array.isArray(s.relics)||s.relics.some(r=>!ownsKey(RELIC,r))||new Set(s.relics).size!==s.relics.length)return false;
    if(!Array.isArray(s.maps)||s.maps.length!==3||s.maps.some(m=>!Array.isArray(m)||m.length!==8||m.some((r,ri)=>!Array.isArray(r)||r.length!==(ri===7?1:3)||r.some((n,li)=>!record(n)||n.row!==ri||n.lane!==(ri===7?1:li)||!(ri===7?n.type==='boss':ownsKey(NODE,n.type))))))return false;
    if(!Array.isArray(s.history)||s.history.length>24||!record(s.stats)||!['battles','turns','played','elites','bosses'].every(k=>int(s.stats[k])))return false;
    for(let i=0;i<s.history.length;i++){
      const n=s.history[i],a=Math.floor(i/8),r=i%8,prev=s.history[i-1];
      if(!record(n)||n.act!==a||n.row!==r||!int(n.lane,0,2)||!s.maps[a][r].some(x=>x.lane===n.lane&&x.type===n.type)||(r>0&&r<7&&Math.abs(n.lane-prev.lane)>1))return false;
    }
    if(s.history.length!==s.act*8+s.row+1)return false;
    if(s.history.length&&s.history.at(-1).act===s.act&&(s.history.at(-1).row!==s.row||s.history.at(-1).lane!==s.lane))return false;
    const currentNode=s.history.at(-1);
    if(['camp','shop','event'].includes(s.phase)&&(!currentNode||currentNode.type!==s.phase))return false;
    if(['battle','reward','lost'].includes(s.phase)&&(!currentNode||!ownsKey(FIGHT,currentNode.type)||s.battle?.type!==currentNode.type))return false;
    if(s.phase==='won'&&(s.act!==2||s.row!==7||s.stats.bosses!==3))return false;
    if(s.phase==='map'&&s.row===7)return false;
    if(s.phase==='lost'&&p.hp!==0)return false;
    if(s.phase!=='lost'&&p.hp===0)return false;
    if(['battle','reward','lost'].includes(s.phase)){
      const b=s.battle;if(!record(b)||!ownsKey(FIGHT,b.type)||!int(b.turn,1)||!int(b.turnPlays)||!int(b.attacksPlayed))return false;
      if(!['draw','hand','discard','exhaust'].every(k=>Array.isArray(b[k])))return false;
      const ids=[...b.draw,...b.hand,...b.discard,...b.exhaust];
      if(ids.length!==s.deck.length||new Set(ids).size!==ids.length||ids.some(id=>!s.deck.some(c=>c.uid===id))||b.hand.length>10)return false;
      if(!Array.isArray(b.enemies)||b.enemies.length<1||b.enemies.length>2||b.enemies.some(e=>!record(e)||!ownsKey(ENEMY,e.key)||!int(e.maxHp,1,9999)||!int(e.hp,0,e.maxHp)||!int(e.block)||!int(e.step)||!statuses(e.status)||typeof e.elite!=='boolean'||!record(e.intent)||!int(e.intent.damage)||!int(e.intent.hits,0,3)||['block','poison','weak','strength'].some(k=>e.intent[k]!==undefined&&!int(e.intent[k]))))return false;
      if(b.enemies.some(e=>JSON.stringify(e.intent)!==JSON.stringify(plan(s,e))))return false;
      if(s.phase==='battle'&&!b.enemies.some(e=>e.hp>0))return false;
      if(s.phase==='reward'&&b.enemies.some(e=>e.hp>0))return false;
    }
    if(s.phase==='reward'&&(!record(s.reward)||!Array.isArray(s.reward.cards)||s.reward.cards.length!==3||s.reward.cards.some(id=>!getCard(id))||!int(s.reward.gold)||typeof s.reward.boss!=='boolean'||!(s.reward.relic===null||ownsKey(RELIC,s.reward.relic))))return false;
    if(s.phase==='shop'&&(!record(s.shop)||!Array.isArray(s.shop.cards)||s.shop.cards.length!==3||s.shop.cards.some(c=>!record(c)||!getCard(c.id)||!int(c.cost)||typeof c.sold!=='boolean')||!(s.shop.relic===null||ownsKey(RELIC,s.shop.relic))||typeof s.shop.relicSold!=='boolean'||typeof s.shop.removed!=='boolean'))return false;
    if(s.phase==='event'&&(!record(s.event)||!int(s.event.id,0,3)))return false;
    return true;
  }
  function serialize(s) {if(!validate(s))throw new Error('Invalid state');const data=JSON.stringify(s);return JSON.stringify({version:VERSION,data,checksum:hash(data)});}
  function restore(text) {try {if(typeof text!=='string'||text.length>1500000)return null;const w=JSON.parse(text);if(w.version!==VERSION||typeof w.data!=='string'||hash(w.data)!==w.checksum)return null;const s=JSON.parse(w.data);return validate(s)?s:null;}catch{return null;}}
  return Object.freeze({VERSION,CARDS,CARD,RELICS,ENEMIES,STATUS,getCard,createGame,dispatch,legalNodes,canPlay,cardValue,cardDamage,previewCard,intentDamage,validate,serialize,restore,clone,hash});
});
