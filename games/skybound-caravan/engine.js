(function(root){
  'use strict';
  const D=typeof module!=='undefined'&&module.exports?require('./data.js'):root.SkyData;
  const copy=x=>JSON.parse(JSON.stringify(x));
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function hash(x){let n=2166136261;for(const c of String(x)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
  function random(s){s.rng=(s.rng+0x6D2B79F5)>>>0;let t=s.rng;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
  const pick=(s,a)=>a.length?a[Math.floor(random(s)*a.length)]:null;
  function shuffle(s,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function cells(m){let a=D.modules[m.id].shape.map(([x,y])=>[x,y]);for(let r=0;r<(m.rot||0);r++)a=a.map(([x,y])=>[-y,x]);const minX=Math.min(...a.map(c=>c[0])),minY=Math.min(...a.map(c=>c[1]));return a.map(([x,y])=>[x-minX+(m.x||0),y-minY+(m.y||0)]);}
  function occupied(s,except){const a=[];s.modules.filter(m=>m.placed&&m.uid!==except).forEach(m=>cells(m).forEach(c=>a.push(c)));s.goods.forEach(g=>a.push([g.x,g.y]));return a;}
  function legal(s,uid,x,y,rot){const m=s.modules.find(m=>m.uid===uid);if(!m||![x,y,rot].every(Number.isInteger)||rot<0||rot>3)return false;const a=cells({...m,x,y,rot}),busy=occupied(s,uid);return a.every(([cx,cy])=>cx>=0&&cy>=0&&cx<6&&cy<4&&!busy.some(([bx,by])=>bx===cx&&by===cy));}
  function fit(s,m){for(let r=0;r<4;r++)for(let y=0;y<4;y++)for(let x=0;x<6;x++)if(legal(s,m.uid,x,y,r)){Object.assign(m,{x,y,rot:r,placed:true});return true;}return false;}
  function moduleAdd(s,id){if(!own(D.modules,id))return;const m={id,uid:s.next++,level:0,x:0,y:0,rot:0,placed:false};s.modules.push(m);fit(s,m);return m;}
  function neighbors(s,m){if(!m.placed)return [];const a=cells(m);return s.modules.filter(n=>n.placed&&n.uid!==m.uid&&cells(n).some(([x,y])=>a.some(([u,v])=>Math.abs(x-u)+Math.abs(y-v)===1)));}
  function deck(s){const a=['shot','shot','brace','brace','tack','supply'].map((id,i)=>({id,uid:'b'+i,level:0}));s.modules.filter(m=>m.placed).forEach(m=>D.modules[m.id].cards.forEach((id,i)=>a.push({id,uid:m.uid+':'+i,level:m.level,module:m.uid})));return a;}
  function makeMap(s){return Array.from({length:3},(_,act)=>{const events=shuffle(s,Array.from({length:8},(_,i)=>act*8+i));return Array.from({length:9},(_,row)=>{
    const kinds=shuffle(s,[['battle'],['event','rest','battle'],['port'],['battle','elite','event'],['storm','event','battle'],['rest','battle','event'],['port'],['elite','battle','rest'],['boss']][row].slice()),foes=shuffle(s,['raider','beetle','wasp','corsair']);
    return Array.from({length:3},(_,lane)=>({act,row,lane,kind:kinds.length===1?kinds[0]:kinds[lane],event:events[row%8],foe:foes[lane]}));
  });});}
  function create(seed='PAPER',ship='swift',difficulty='standard'){
    if(!own(D.ships,ship))ship='swift';seed=String(seed).trim().slice(0,32)||'PAPER';const base=D.ships[ship];
    const s={version:1,seed,rng:hash(seed),ship,difficulty:difficulty==='casual'?'casual':'standard',phase:'map',act:0,row:-1,lane:1,hp:base.hp,maxHp:base.hp,gold:72,fuel:7,modules:[],goods:[],relics:[],next:1,visited:[],stats:{cards:0,turns:0,battles:0,damage:0,trades:0,nodes:0,retries:0,rescues:0},journal:[],checkpoint:null};
    if(s.difficulty==='casual'){s.hp+=18;s.maxHp+=18;s.gold+=20;}s.routes=makeMap(s);base.modules.forEach(id=>moduleAdd(s,id));return s;
  }
  function log(s,key,values={}){s.journal.push({key,values});if(s.journal.length>40)s.journal.shift();}
  function has(s,id){return s.relics.includes(id);}
  function foe(s,target=s.battle.target||0){return target===1&&s.battle.escort?s.battle.escort:s.battle;}
  function foes(s){return [s.battle,...(s.battle.escort?[s.battle.escort]:[])];}
  function intent(s,target=0){const b=s.battle,f=foe(s,target),e=D.enemies[f.enemy],p=e.pattern[(b.turn-1)%e.pattern.length];let n=p[1];if(['attack','breach'].includes(p[0]))n+=s.act*2+f.strength+(s.act===2?Math.floor((b.turn-1)/4):0);return {type:p[0],value:n,hits:p[2]||1};}
  function draw(s,n){const b=s.battle;for(let i=0;i<n&&b.hand.length<8;i++){if(!b.draw.length){b.draw=shuffle(s,b.discard.splice(0));if(!b.draw.length)break;}b.hand.push(b.draw.pop());}}
  function startTurn(s){const b=s.battle;b.linked=false;b.energy=3+(b.turn===1&&s.ship==='swift'?1:0)+(b.turn===1&&has(s,'kettle')?1:0);b.block=b.retain?Math.floor(b.block/2):0;b.retain=0;b.reflect=0;b.evade=0;b.attacks=0;b.wind=0;b.guard=0;b.enemyBlock=b.turn===1?(s.act===2?6:0):b.enemyBlock;b.weak=Math.max(0,b.weak-1);draw(s,5+(b.turn===1&&s.act===0?1:0)+(b.turn===1&&has(s,'chart')?1:0));if(has(s,'thimble'))b.block+=3;if(has(s,'feather')&&b.turn===1)b.evade++;}
  function startBattle(s,node){const id=node.kind==='boss'?'boss'+s.act:node.kind==='elite'?'sentinel':node.kind==='storm'?'storm':node.foe;const e=D.enemies[id],hp=e.hp+s.act*(e.boss?0:14);
    s.phase='battle';s.battle={enemy:id,hp,maxHp:hp,enemyBlock:0,armor:e.armor||0,strength:0,burn:0,expose:0,enemyWeak:0,weak:0,turn:1,energy:0,block:0,evade:0,reflect:0,retain:0,attacks:0,wind:0,guard:0,playedAttacks:0,target:0,escort:null,draw:shuffle(s,deck(s)),hand:[],discard:[],exhaust:[],last:[]};
    if(s.act>0&&node.kind!=='storm'){const other=pick(s,['raider','wasp','corsair'].filter(x=>x!==id)),ehp=24+s.act*8;s.battle.escort={enemy:other,hp:ehp,maxHp:ehp,enemyBlock:s.act===2?6:0,armor:0,strength:0,burn:0,expose:0,enemyWeak:0};}startTurn(s);if(has(s,'spool'))s.battle.retain=1;
  }
  function hurt(s,n,cause){n=Math.max(0,Math.floor(n));s.hp=Math.max(0,s.hp-n);s.stats.damage+=n;if(!s.hp){s.phase='lost';s.cause=cause;log(s,'lost',{cause});}}
  function damageEnemy(s,n,pierce=false,target=s.battle.target){const b=foe(s,target);let hit=Math.max(0,Math.floor(n));if(!pierce)hit=Math.max(0,hit-b.armor);const blocked=pierce?0:Math.min(hit,b.enemyBlock);b.enemyBlock-=blocked;hit=Math.min(b.hp,hit-blocked);b.hp=Math.max(0,b.hp-hit);return hit;}
  function effects(s,card){const b=s.battle,f=foe(s),base=D.cards[card.id],p={...base};let attackBonus=card.level*2,blockBonus=card.level*2;
    if(card.module){const m=s.modules.find(m=>m.uid===card.module),ns=neighbors(s,m),family=D.modules[m.id].family;if(family==='fire'&&ns.some(n=>D.modules[n.id].family==='wind'))attackBonus+=2;if(family==='guard'&&ns.some(n=>D.modules[n.id].family==='guard'))blockBonus+=2;if(family==='wind'&&ns.some(n=>D.modules[n.id].family==='fire'))attackBonus++;}
    if(p.attack){p.attack+=attackBonus+(has(s,'lens')?1:0)+(has(s,'bell')&&!b.playedAttacks?4:0)+(p.chain?b.attacks*p.chain:0)+(p.momentum?b.wind*p.momentum:0)+(p.scaleEvade?b.evade*p.scaleEvade:0)+(p.scaleEnergy?Math.max(0,b.energy-p.cost)*p.scaleEnergy:0);if(s.ship==='ember'&&(b.attacks+1)%3===0)p.attack+=5;p.attack=Math.max(0,p.attack-b.weak)+f.expose;}
    if(p.block)p.block+=blockBonus+(s.ship==='bastion'&&!b.guard?3:0);if(p.ram)p.attack=Math.min(30,b.block)+attackBonus+f.expose;
    return p;
  }
  function preview(s,index){if(s.phase!=='battle'||!s.battle.hand[index])return null;const p=effects(s,s.battle.hand[index]),b=foe(s);let damage=0,shield=b.enemyBlock;for(let k=0;k<(p.hits||1);k++){let n=Math.max(0,(p.attack||0)-(p.pierce?0:b.armor));let v=p.pierce?0:Math.min(shield,n);shield-=v;damage+=n-v;}return {...p,damage:Math.min(b.hp,damage)};}
  // The hold layout determines the available links. Return candidates in
  // module order so inspecting a link never discloses the next draw.
  function linkedCards(s,index){
    if(s.phase!=='battle'||!Number.isInteger(index)||s.battle.linked)return [];
    const b=s.battle,from=b.hand[index];
    if(!from?.module)return [];
    const part=s.modules.find(m=>m.uid===from.module);
    if(!part?.placed)return [];
    const connected=new Set(neighbors(s,part).map(m=>m.uid));
    return b.draw.filter(c=>connected.has(c.module))
      .sort((a,b)=>a.module-b.module||a.uid.localeCompare(b.uid));
  }
  function incoming(s){if(s.phase!=='battle')return 0;const next=copy(s);dispatch(next,{type:'end'});return Math.max(0,s.hp-next.hp);}
  function winBattle(s){const b=s.battle,node=s.routes[s.act][s.row][s.lane];s.stats.battles++;s.gold+=22+s.act*7+(node.kind==='elite'?14:0)+(has(s,'coin')?5:0);s.hp=Math.min(s.maxHp,s.hp+(has(s,'seed')?4:0));s.lastBattle={turns:b.turn,enemy:b.enemy};delete s.battle;if(node.kind==='boss'&&s.act===2){s.phase='won';log(s,'arrived');return;}s.phase='reward';const ids=Object.keys(D.modules);s.reward={modules:shuffle(s,ids.slice()).slice(0,3),relic:node.kind==='boss'||node.kind==='elite'?pick(s,D.relics.filter(r=>!has(s,r))):null,boss:node.kind==='boss'};}
  function advance(s){if(s.row===8){if(s.act===2){s.phase='won';log(s,'arrived');return;}s.act++;s.row=-1;s.lane=1;s.fuel=Math.max(s.fuel,5);s.hp=Math.min(s.maxHp,s.hp+16);}s.phase='map';delete s.port;delete s.reward;delete s.event;}
  function applyOutcome(s,o){if(o.gold)s.gold+=o.gold;if(o.fuel)s.fuel=Math.min(12,s.fuel+o.fuel);if(o.hp){if(o.hp<0)hurt(s,-o.hp,'event');else s.hp=Math.min(s.maxHp,s.hp+o.hp);}if(o.module)moduleAdd(s,o.module);if(o.relic){if(!has(s,o.relic))s.relics.push(o.relic);else s.gold+=15;}}
  function affordable(s,o){return s.gold+(o.gold||0)>=0&&s.fuel+(o.fuel||0)>=0;}
  function makePort(s){const ids=shuffle(s,Object.keys(D.modules).slice()),family=D.ships[s.ship].family;const featured=ids.find(id=>D.modules[id].family===family);s.port={offers:[featured,...ids.filter(id=>id!==featured).slice(0,3)].map(id=>({id,sold:false})),stock:[3,3,3],fuel:2,repair:1};}
  function dispatch(s,a){if(!s||!a||typeof a.type!=='string')return {ok:false,error:'invalid'};const phase=s.phase;
    if(a.type==='rescue'){if(phase!=='map'||s.fuel>0)return {ok:false,error:'phase'};s.gold=Math.max(0,s.gold-12);s.fuel=1;s.stats.rescues=(s.stats.rescues||0)+1;return {ok:true};}
    if(a.type==='enter'){
      if(phase!=='map'||!Number.isInteger(a.lane)||a.lane<0||a.lane>2||Math.abs(a.lane-s.lane)>1)return {ok:false,error:'route'};
      s.checkpoint=copy({...s,checkpoint:null});s.row++;s.lane=a.lane;const node=s.routes[s.act][s.row][s.lane];s.stats.nodes++;s.visited.push([s.act,s.row,s.lane]);if(s.fuel)s.fuel--;else hurt(s,5,'fuel');if(s.phase==='lost')return {ok:true};
      if(['battle','elite','boss','storm'].includes(node.kind))startBattle(s,node);else if(node.kind==='port'){s.phase='port';makePort(s);}else if(node.kind==='event'){s.phase='event';s.event=node.event;}else s.phase='rest';return {ok:true};
    }
    if(a.type==='target'){if(phase!=='battle'||![0,1].includes(a.index)||a.index===1&&!s.battle.escort||!foe(s,a.index).hp)return {ok:false,error:'target'};s.battle.target=a.index;return {ok:true};}
    if(a.type==='link'){
      if(phase!=='battle')return {ok:false,error:'phase'};
      const card=linkedCards(s,a.index).find(c=>c.uid===a.uid);
      if(!card)return {ok:false,error:'card'};
      const b=s.battle;
      b.draw.splice(b.draw.indexOf(card),1);
      b.exhaust.push(b.hand[a.index]);
      b.hand[a.index]=card;
      b.linked=true;
      b.last=[];
      return {ok:true};
    }
    if(a.type==='play'){
      const b=s.battle;if(phase!=='battle'||!Number.isInteger(a.index)||!b.hand[a.index])return {ok:false,error:'card'};const card=b.hand[a.index],p=effects(s,card);if(b.energy<p.cost)return {ok:false,error:'energy'};
      b.energy-=p.cost;b.hand.splice(a.index,1);b.last=[];if(p.block){b.block+=p.block;b.guard++;b.last.push(['block',p.block]);}if(p.attack){let n=0;for(let k=0;k<(p.hits||1);k++)n+=damageEnemy(s,p.attack,p.pierce);b.attacks++;b.playedAttacks++;b.last.push(['attack',n]);}if(card.module&&D.modules[D.cards[card.id].module].family==='wind')b.wind++;
      const f=foe(s);for(const key of ['evade','reflect','retain'])if(p[key])b[key]+=p[key];for(const key of ['burn','expose'])if(p[key])f[key]+=p[key];if(p.weak)f.enemyWeak+=p.weak;if(p.cleanse){b.weak=0;f.enemyWeak+=2;}if(p.heal)s.hp=Math.min(s.maxHp,s.hp+p.heal);if(p.hurt)hurt(s,p.hurt,'overheat');if(p.energy)b.energy=Math.min(10,b.energy+p.energy);if(p.draw)draw(s,p.draw);(p.exhaust?b.exhaust:b.discard).push(card);s.stats.cards++;if(s.phase!=='lost'){if(foes(s).every(f=>f.hp<=0))winBattle(s);else if(!f.hp)b.target=foes(s).findIndex(f=>f.hp>0);}return {ok:true};
    }
    if(a.type==='end'){
      if(phase!=='battle')return {ok:false,error:'phase'};const b=s.battle;b.last=[];
      for(const [idx,f] of foes(s).entries()){
        if(f.hp<=0)continue;if(f.burn){const n=damageEnemy(s,f.burn,true,idx);b.last.push(['burn',n]);f.burn=Math.max(0,f.burn-1);}if(!f.hp)continue;
        const i=intent(s,idx);f.enemyBlock=0;if(i.type==='breach')b.block=Math.floor(b.block/2);
        if(['attack','breach'].includes(i.type))for(let k=0;k<i.hits;k++){if(b.evade){b.evade--;if(s.ship==='swift')damageEnemy(s,4,true,idx);if(!f.hp)break;continue;}const n=Math.max(0,i.value-f.enemyWeak-(s.difficulty==='casual'?2:0)),blocked=Math.min(n,b.block);b.block-=blocked;hurt(s,n-blocked,'battle');if(blocked&&b.reflect)damageEnemy(s,b.reflect,true,idx);if(s.phase==='lost'||!f.hp)break;}
        else if(i.type==='block')f.enemyBlock+=i.value;else if(i.type==='charge')f.strength+=i.value;else b.weak+=i.value+1;
        if(s.phase==='lost')return {ok:true};
      }
      if(foes(s).every(f=>f.hp<=0)||b.enemy==='storm'&&b.turn>=5){winBattle(s);return {ok:true};}
      if(s.act===1&&b.turn===1){const n=Math.max(0,3-b.block);b.block=Math.max(0,b.block-3);hurt(s,n,'weather');if(s.phase==='lost')return {ok:true};}
      b.armor=(D.enemies[b.enemy].armor||0)+(b.enemy==='boss2'&&b.attacks>=3?3:0);foes(s).forEach(f=>f.enemyWeak=Math.max(0,f.enemyWeak-1));if(!foe(s).hp)b.target=foes(s).findIndex(f=>f.hp>0);b.discard.push(...b.hand.splice(0));b.turn++;s.stats.turns++;startTurn(s);return {ok:true};
    }
    if(a.type==='reward'){
      if(phase!=='reward'||!Number.isInteger(a.index)||a.index< -1||a.index>2)return {ok:false,error:'reward'};if(a.index>=0)moduleAdd(s,s.reward.modules[a.index]);else{s.gold+=12;s.fuel=Math.min(12,s.fuel+2);}if(s.reward.relic&&!has(s,s.reward.relic))s.relics.push(s.reward.relic);advance(s);return {ok:true};
    }
    if(a.type==='leave'){if(phase!=='port')return {ok:false,error:'phase'};advance(s);return {ok:true};}
    if(a.type==='event'){
      if(phase!=='event'||![0,1].includes(a.index))return {ok:false,error:'phase'};const o=D.events[s.event][a.index];if(!affordable(s,o))return {ok:false,error:'money'};applyOutcome(s,o);log(s,'eventDone',{event:s.event,choice:a.index});if(s.phase!=='lost')advance(s);return {ok:true};
    }
    if(a.type==='rest'){
      if(phase!=='rest'||![0,1,2].includes(a.index))return {ok:false,error:'phase'};
      if(a.index===0)s.hp=Math.min(s.maxHp,s.hp+24);if(a.index===1){s.fuel=Math.min(12,s.fuel+5);s.gold+=8;}if(a.index===2){const m=s.modules.find(m=>m.uid===a.uid);if(!m||m.level>=2)return {ok:false,error:'module'};m.level++;}advance(s);return {ok:true};
    }
    if(a.type==='buy'){
      if(phase!=='port'||!Number.isInteger(a.index))return {ok:false,error:'phase'};const offer=s.port.offers[a.index];if(!offer||offer.sold||s.gold<D.modules[offer.id].price)return {ok:false,error:'money'};s.gold-=D.modules[offer.id].price;offer.sold=true;moduleAdd(s,offer.id);return {ok:true};
    }
    if(a.type==='service'){
      if(phase!=='port'||!['fuel','repair'].includes(a.kind)||!s.port[a.kind]||s.gold<14)return {ok:false,error:'money'};
      if(a.kind==='fuel'&&s.fuel>=12||a.kind==='repair'&&s.hp>=s.maxHp)return {ok:false,error:'full'};
      s.gold-=14;s.port[a.kind]--;if(a.kind==='fuel')s.fuel=Math.min(12,s.fuel+5);else s.hp=Math.min(s.maxHp,s.hp+22);return {ok:true};
    }
    if(a.type==='trade'){
      if(phase!=='port'||!Number.isInteger(a.index)||a.index<0||a.index>2)return {ok:false,error:'phase'};const idx=a.index,id=D.goods[idx],price=D.prices[s.act][idx];
      if(a.sell){const at=s.goods.findIndex(g=>g.id===id);if(at<0)return {ok:false,error:'goods'};s.goods.splice(at,1);s.gold+=price-3+(has(s,'coin')?1:0);}
      else {if(s.gold<price||!s.port.stock[idx])return {ok:false,error:'money'};const busy=occupied(s);let spot;for(let y=0;y<4&&!spot;y++)for(let x=0;x<6;x++)if(!busy.some(c=>c[0]===x&&c[1]===y)){spot={x,y};break;}if(!spot)return {ok:false,error:'space'};s.gold-=price;s.port.stock[idx]--;s.goods.push({id,...spot});}s.stats.trades++;return {ok:true};
    }
    if(['place','stash','upgrade','sellModule'].includes(a.type)){
      if(!['map','port','rest','reward','event'].includes(phase))return {ok:false,error:'phase'};const m=s.modules.find(m=>m.uid===a.uid);if(!m)return {ok:false,error:'module'};
      if(a.type==='place'){if(!legal(s,a.uid,a.x,a.y,a.rot))return {ok:false,error:'space'};Object.assign(m,{x:a.x,y:a.y,rot:a.rot,placed:true});}
      if(a.type==='stash')m.placed=false;
      if(a.type==='upgrade'){if(phase!=='port'||s.gold<24||m.level>=2)return {ok:false,error:'money'};m.level++;s.gold-=24;}
      if(a.type==='sellModule'){if(phase!=='port')return {ok:false,error:'phase'};s.gold+=Math.floor(D.modules[m.id].price*.45);s.modules=s.modules.filter(n=>n.uid!==m.uid);}
      return {ok:true};
    }
    if(a.type==='retry'){if(phase!=='lost'||!s.checkpoint)return {ok:false,error:'phase'};const c=copy(s.checkpoint);c.stats.retries=s.stats.retries+1;Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,c);return {ok:true};}
    return {ok:false,error:'invalid'};
  }
  function valid(s,nested=false){
    if(!s||s.version!==1||!own(D.ships,s.ship)||!['casual','standard'].includes(s.difficulty)||!['map','battle','reward','port','rest','event','won','lost'].includes(s.phase))return false;
    if(typeof s.seed!=='string'||s.seed.length>32||![s.hp,s.maxHp,s.gold,s.fuel,s.rng,s.act,s.row,s.lane,s.next].every(Number.isInteger)||s.hp<0||s.hp>s.maxHp||s.maxHp>200||s.gold<0||s.gold>100000||s.fuel<0||s.fuel>12||s.act<0||s.act>2||s.row< -1||s.row>8||s.lane<0||s.lane>2||s.rng<0||s.rng>4294967295)return false;
    if(!Array.isArray(s.modules)||s.modules.length>200||!Array.isArray(s.goods)||s.goods.length>24||!Array.isArray(s.relics)||!s.relics.every(id=>D.relics.includes(id))||new Set(s.relics).size!==s.relics.length)return false;
    if(!s.modules.every(m=>m&&own(D.modules,m.id)&&Number.isInteger(m.uid)&&m.uid>0&&m.uid<s.next&&[0,1,2].includes(m.level)&&[0,1,2,3].includes(m.rot)&&typeof m.placed==='boolean'&&Number.isInteger(m.x)&&Number.isInteger(m.y)))return false;
    if(new Set(s.modules.map(m=>m.uid)).size!==s.modules.length||!s.goods.every(g=>g&&D.goods.includes(g.id)&&Number.isInteger(g.x)&&Number.isInteger(g.y)))return false;
    const all=occupied(s);if(!all.every(([x,y])=>x>=0&&y>=0&&x<6&&y<4)||new Set(all.map(c=>c.join(','))).size!==all.length)return false;
    if(!Array.isArray(s.routes)||s.routes.length!==3||!s.routes.every((act,a)=>Array.isArray(act)&&act.length===9&&act.every((row,r)=>Array.isArray(row)&&row.length===3&&row.every((n,l)=>n&&n.act===a&&n.row===r&&n.lane===l&&['battle','elite','event','port','storm','rest','boss'].includes(n.kind)&&Number.isInteger(n.event)&&n.event>=0&&n.event<24&&own(D.enemies,n.foe)))))return false;
    if(!s.stats||!['cards','turns','battles','damage','trades','nodes','retries'].every(k=>Number.isInteger(s.stats[k])&&s.stats[k]>=0)||!Array.isArray(s.visited)||s.visited.length>27||!s.visited.every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isInteger)&&v[0]>=0&&v[0]<3&&v[1]>=0&&v[1]<9&&v[2]>=0&&v[2]<3)||!Array.isArray(s.journal)||s.journal.length>40)return false;
    if(s.stats.rescues!==undefined&&(!Number.isInteger(s.stats.rescues)||s.stats.rescues<0))return false;
    if(s.phase==='map'&&s.row===8||s.phase==='won'&&(s.act!==2||s.row!==8)||!['map','won','lost'].includes(s.phase)&&s.row<0||s.phase!=='lost'&&s.hp===0)return false;
    const node=s.row>=0?s.routes[s.act][s.row][s.lane]:null;
    if(s.phase==='port'&&node.kind!=='port'||s.phase==='event'&&node.kind!=='event'||s.phase==='rest'&&node.kind!=='rest'||['battle','reward'].includes(s.phase)&&!['battle','elite','boss','storm'].includes(node.kind))return false;
    if(s.phase==='battle'){
      const b=s.battle;if(!b||!own(D.enemies,b.enemy)||!['hp','maxHp','enemyBlock','armor','strength','burn','expose','enemyWeak','weak','turn','energy','block','evade','reflect','retain','attacks','wind','guard','playedAttacks'].every(k=>Number.isInteger(b[k])&&b[k]>=0&&b[k]<100000)||b.turn<1||b.hp>b.maxHp||b.energy>10)return false;
      if(![0,1].includes(b.target)||b.target===1&&!b.escort||b.escort&&(!own(D.enemies,b.escort.enemy)||!['hp','maxHp','enemyBlock','armor','strength','burn','expose','enemyWeak'].every(k=>Number.isInteger(b.escort[k])&&b.escort[k]>=0&&b.escort[k]<100000)||b.escort.hp>b.escort.maxHp)||!foe(s).hp)return false;
      if(Object.hasOwn(b,'linked')&&typeof b.linked!=='boolean')return false;
      const allCards=[];for(const pile of ['draw','hand','discard','exhaust']){if(!Array.isArray(b[pile])||b[pile].length>500)return false;allCards.push(...b[pile]);}const expected=deck(s);if(allCards.length!==expected.length||new Set(allCards.map(c=>c?.uid)).size!==allCards.length||!allCards.every(c=>expected.some(e=>JSON.stringify(e)===JSON.stringify(c)))||b.hand.length>8||!Array.isArray(b.last))return false;
      if(b.linked&&!b.exhaust.some(c=>c.module))return false;
    }
    if(s.phase==='reward'&&(!s.reward||!Array.isArray(s.reward.modules)||s.reward.modules.length!==3||!s.reward.modules.every(id=>own(D.modules,id))||s.reward.relic!=null&&!D.relics.includes(s.reward.relic)))return false;
    if(s.phase==='event'&&(!Number.isInteger(s.event)||!D.events[s.event]))return false;
    if(s.phase==='port'){const p=s.port;if(!p||!Array.isArray(p.offers)||p.offers.length!==4||!p.offers.every(o=>o&&own(D.modules,o.id)&&typeof o.sold==='boolean')||!Array.isArray(p.stock)||p.stock.length!==3||!p.stock.every(n=>Number.isInteger(n)&&n>=0&&n<=3)||![0,1,2].includes(p.fuel)||![0,1].includes(p.repair))return false;}
    if(s.checkpoint&&(nested||!valid(s.checkpoint,true)||s.checkpoint.phase!=='map'))return false;
    return true;
  }
  function encode(s){const payload=JSON.stringify(s);return JSON.stringify({payload,checksum:hash(payload)});}
  function decode(raw){try{if(typeof raw!=='string'||raw.length>1000000)return null;const e=JSON.parse(raw);if(typeof e.payload!=='string'||hash(e.payload)!==e.checksum)return null;const s=JSON.parse(e.payload);return valid(s)?s:null;}catch{return null;}}
  const api={D,create,dispatch,deck,cells,neighbors,legal,occupied,preview,linkedCards,intent,incoming,effects,foe,foes,copy,hash,valid,encode,decode};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;root.SkyEngine=api;
})(typeof window!=='undefined'?window:globalThis);
