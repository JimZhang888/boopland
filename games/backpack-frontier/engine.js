(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Frontier = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 6, H = 5, ROUNDS = 16, TARGET = 10, VERSION = 1;
  const SHAPES = { one:[[0,0]], two:[[0,0],[0,1]], three:[[0,0],[0,1],[0,2]], square:[[0,0],[1,0],[0,1],[1,1]], elbow:[[0,0],[0,1],[1,1]], tee:[[0,0],[1,0],[2,0],[1,1]], bow:[[0,0],[1,0],[1,1],[0,2],[1,2]] };
  const list = [
    ['knife',3,'two','weapon',{damage:5,cooldown:1.8,cost:1.5}],
    ['staff',3,'three','weapon',{damage:6,cooldown:2.6,cost:1.6}],
    ['bow',6,'bow','weapon',{damage:12,cooldown:3.4,cost:3}],
    ['hammer',7,'tee','weapon',{damage:17,cooldown:4,cost:4}],
    ['spear',5,'three','weapon',{damage:9,cooldown:2.7,cost:2.6,pierce:.35}],
    ['sling',4,'elbow','weapon',{damage:7,cooldown:2.3,cost:1.8}],
    ['buckler',4,'elbow','armor',{shield:16}],
    ['coat',6,'square','armor',{shield:25,hp:8}],
    ['boots',4,'two','tool',{capacity:4,regen:.3}],
    ['water',4,'two','food',{regen:.65}],
    ['berry',2,'one','food',{heal:2,period:4}],
    ['bread',3,'two','food',{hp:14,capacity:2}],
    ['herb',3,'one','food',{heal:3,period:5,cleanse:1}],
    ['tea',5,'two','food',{regen:.45,heal:2,period:5}],
    ['resin',3,'one','tool',{},'poison','weapon',1,[[1,0],[0,-1]]],
    ['stone',2,'one','tool',{},'damage','weapon',2,[[0,-1],[1,0]]],
    ['whetstone',5,'two','tool',{},'damage','weapon',4,[[1,0],[1,1]]],
    ['feather',3,'one','tool',{},'haste','weapon',.15,[[0,-1],[1,0]]],
    ['clover',4,'one','tool',{},'crit','weapon',.2,[[0,-1],[1,0],[0,1]]],
    ['compass',6,'two','tool',{},'damage','weapon',3,[[-1,0],[1,1],[0,-1]]],
    ['lantern',5,'elbow','tool',{},'healing','food',2,[[1,0],[0,-1],[2,1]]],
    ['thread',2,'one','tool',{hp:6},'shield','armor',12,[[0,-1],[1,0]]],
    ['map',5,'elbow','tool',{},'regen','tool',.35,[[1,0],[0,-1],[2,1]]],
    ['bell',5,'two','tool',{shield:5},'saving','weapon',.5,[[1,0],[1,1]]],
    ['flintblade',8,'two','weapon',{damage:11,cooldown:1.8,cost:1.7,pierce:.2}],
    ['emberstaff',9,'three','weapon',{damage:10,cooldown:2.6,cost:1.8,poison:2}],
    ['leafshield',9,'elbow','armor',{shield:36,reflect:1}],
    ['springflask',10,'two','food',{regen:1,heal:3,period:4,cleanse:1}],
    ['windbow',13,'bow','weapon',{damage:17,cooldown:2.8,cost:2.5,crit:.1}],
    ['trailmaul',15,'tee','weapon',{damage:25,cooldown:3.6,cost:3.3,pierce:.5}]
  ];
  const ITEMS = Object.freeze(Object.assign(Object.create(null),Object.fromEntries(list.map(([id,price,shape,tag,stats,effect,target,amount,stars])=>[id,Object.freeze({id,price,shape:SHAPES[shape],tag,stats:Object.freeze(stats),effect,target,amount,stars:stars||[]})]))));
  // Saved IDs must be primitive strings, never inherited keys or coerced arrays/objects.
  const isItemType = type=>typeof type==='string'&&Object.hasOwn(ITEMS,type);
  const itemDefinition = type=>isItemType(type)?ITEMS[type]:null;
  const RECIPES = [['knife','stone','flintblade'],['staff','resin','emberstaff'],['buckler','thread','leafshield'],['water','herb','springflask'],['bow','feather','windbow'],['hammer','compass','trailmaul']];
  const integer = (n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  const validGold = gold=>integer(gold,0,100000);
  function balanceAfter(state,delta) {
    if(!validGold(state.gold)||!Number.isSafeInteger(delta))return null;
    const gold=state.gold+delta;return validGold(gold)?gold:null;
  }
  const clone = x=>JSON.parse(JSON.stringify(x));
  function random(ctx) { let x=ctx.rng>>>0; x^=x<<13; x^=x>>>17; x^=x<<5; ctx.rng=(x>>>0)||1; return ctx.rng/4294967296; }
  function seedNumber(value) { if (typeof value==='number') return (value>>>0)||1; let n=2166136261; for (const c of String(value)) n=Math.imul(n^c.charCodeAt(0),16777619); return (n>>>0)||1; }
  function geometry(type, rot=0) {
    const d=itemDefinition(type); if(!d||!integer(rot,0,3)) throw new Error('geometry');
    const turn=([x,y])=>{for(let r=0;r<rot;r++) [x,y]=[-y,x]; return [x,y];};
    const cells=d.shape.map(turn), minX=Math.min(...cells.map(c=>c[0])), minY=Math.min(...cells.map(c=>c[1]));
    const offset=([x,y])=>[x-minX,y-minY];
    return {cells:cells.map(offset),stars:d.stars.map(turn).map(offset)};
  }
  function cells(item) { if(item.x===null) return []; return geometry(item.type,item.rot).cells.map(([x,y])=>[x+item.x,y+item.y]); }
  function at(items,x,y,ignore) { return items.find(i=>i.uid!==ignore&&cells(i).some(c=>c[0]===x&&c[1]===y)); }
  function canPlace(items,type,x,y,rot=0,ignore) {
    if(!isItemType(type)||!integer(x,0,W-1)||!integer(y,0,H-1)||!integer(rot,0,3)) return false;
    return geometry(type,rot).cells.every(([cx,cy])=>x+cx<W&&y+cy<H&&!at(items,x+cx,y+cy,ignore));
  }
  function addItem(state,type,x=null,y=null,rot=0) { if(!isItemType(type))throw new Error('item');const item={uid:state.nextId++,type,x,y,rot}; state.items.push(item); return item; }
  function move(state,uid,x,y,rot) {
    if(state.phase!=='shop') return {ok:false,error:'phase'};
    const item=state.items.find(i=>i.uid===uid); if(!item||!isItemType(item.type)) return {ok:false,error:'missing'};
    if(x===null) { if(item.x!==null&&state.items.filter(i=>i.x===null).length>=8) return {ok:false,error:'stashFull'}; item.x=null; item.y=null; delete item.reserve; if(integer(rot,0,3))item.rot=rot; return {ok:true}; }
    if(!canPlace(state.items,item.type,x,y,rot,uid)) return {ok:false,error:'blocked'};
    Object.assign(item,{x,y,rot}); return {ok:true};
  }
  function adjacent(a,b) { return cells(a).some(([x,y])=>cells(b).some(([xx,yy])=>Math.abs(x-xx)+Math.abs(y-yy)===1)); }
  function links(items) {
    const out=[];
    for(const source of items.filter(i=>i.x!==null)) {
      const d=itemDefinition(source.type),seen=new Set();if(!d)throw new Error('item');
      for(const [sx,sy] of geometry(source.type,source.rot).stars) {
        const target=at(items,source.x+sx,source.y+sy,source.uid);
        if(target&&itemDefinition(target.type)?.tag===d.target&&!seen.has(target.uid)) { seen.add(target.uid);out.push({source:source.uid,target:target.uid,sourceType:source.type,targetType:target.type,effect:d.effect,amount:d.amount}); }
      }
    }
    return out;
  }
  function profile(items,round=1,starBonuses=true) {
    const result={hp:64+round*4,shield:0,capacity:8,regen:2.3,reflect:0,weapons:[],healers:[],links:starBonuses?links(items):[]};
    for(const item of items.filter(i=>i.x!==null)) {
      const d=itemDefinition(item.type);if(!d)throw new Error('item');const s={...d.stats};
      for(const link of result.links.filter(l=>l.target===item.uid)) {
        if(link.effect==='damage') s.damage=(s.damage||0)+link.amount;
        if(link.effect==='poison') s.poison=(s.poison||0)+link.amount;
        if(link.effect==='haste') s.cooldown*=1-link.amount;
        if(link.effect==='crit') s.crit=(s.crit||0)+link.amount;
        if(link.effect==='saving') s.cost=Math.max(.3,s.cost-link.amount);
        if(link.effect==='healing') { s.heal=(s.heal||0)+link.amount; s.period=s.period||5; }
        if(link.effect==='shield') s.shield=(s.shield||0)+link.amount;
        if(link.effect==='regen') s.regen=(s.regen||0)+link.amount;
      }
      for(const k of ['hp','shield','capacity','regen','reflect']) result[k]+=s[k]||0;
      if(d.tag==='weapon')result.weapons.push({uid:item.uid,type:item.type,...s,cooldown:Math.max(.45,s.cooldown),crit:Math.min(.75,s.crit||0)});
      if(s.heal)result.healers.push({uid:item.uid,type:item.type,...s});
    }
    const reserved=items.find(i=>i.reserve===true && i.x!==null);
    if(reserved)result.reserve=reserved.uid;
    result.demand=result.weapons.reduce((n,w)=>n+w.cost/w.cooldown,0);
    return result;
  }
  function shopPool(round) { const tier=round<5?0:round<9?1:2; return list.slice(0,24).filter((d,i)=>tier>0||i<18).map(d=>d[0]); }
  function fillShop(state) {
    const pool=shopPool(state.round);
    state.shop=Array.from({length:4},(_,i)=>state.shop?.[i]?.locked?state.shop[i]:{type:pool[Math.floor(random(state)*pool.length)],locked:false});
  }
  function buy(state,index) {
    if(state.phase!=='shop')return {ok:false,error:'phase'};
    if(!integer(index,0,3))return {ok:false,error:'missing'};
    const offer=state.shop[index],d=itemDefinition(offer?.type);if(!d)return {ok:false,error:'missing'};
    const gold=balanceAfter(state,-d.price);if(gold===null)return {ok:false,error:'gold'};
    if(state.items.filter(i=>i.x===null).length>=8)return {ok:false,error:'stashFull'};
    state.gold=gold; const item=addItem(state,offer.type); state.shop[index]=null; return {ok:true,uid:item.uid};
  }
  function sell(state,uid) {
    if(state.phase!=='shop')return {ok:false,error:'phase'};
    const index=state.items.findIndex(i=>i.uid===uid); if(index<0)return {ok:false,error:'missing'};
    const d=itemDefinition(state.items[index].type);if(!d)return {ok:false,error:'missing'};
    const price=Math.max(1,Math.floor(d.price/2)),gold=balanceAfter(state,price);if(gold===null)return {ok:false,error:'gold'};
    state.items.splice(index,1);state.gold=gold;return {ok:true,price};
  }
  function refresh(state) { if(state.phase!=='shop')return {ok:false,error:'phase'};const gold=balanceAfter(state,-2);if(gold===null)return {ok:false,error:'gold'}; if(state.shop.every(i=>i?.locked))return {ok:false,error:'allLocked'}; state.gold=gold; fillShop(state);return {ok:true}; }
  function lock(state,index) { if(state.phase!=='shop'||!integer(index,0,3)||!isItemType(state.shop[index]?.type))return {ok:false,error:'missing'};state.shop[index].locked=!state.shop[index].locked;return {ok:true}; }
  function craftable(state,recipeIndex) {
    if(!integer(recipeIndex,0,RECIPES.length-1))return null;const r=RECIPES[recipeIndex];
    for(const a of state.items.filter(i=>i.type===r[0]&&i.x!==null)) for(const b of state.items.filter(i=>i.type===r[1]&&i.x!==null)) if(adjacent(a,b))return [a,b];
    return null;
  }
  function craft(state,index) {
    if(state.phase!=='shop')return {ok:false,error:'phase'};
    const pair=craftable(state,index);if(!pair)return {ok:false,error:'craftAdjacent'};
    const [a,b]=pair, type=RECIPES[index][2], remaining=state.items.filter(i=>i.uid!==a.uid&&i.uid!==b.uid);
    const fits=canPlace(remaining,type,a.x,a.y,a.rot);
    if(!fits&&remaining.filter(i=>i.x===null).length>=8)return {ok:false,error:'stashFull'};
    state.items=remaining; const item=addItem(state,type,fits?a.x:null,fits?a.y:null,a.rot);return {ok:true,uid:item.uid,type};
  }
  const archetypes=[['knife','spear','boots','feather','stone','bow','compass','windbow'],['buckler','hammer','bread','thread','coat','bell','leafshield','trailmaul'],['staff','water','herb','resin','lantern','tea','springflask','emberstaff'],['sling','knife','clover','whetstone','boots','map','flintblade','windbow']];
  function placeBest(items,item,ctx) {
    let best=null,score=-Infinity;
    for(let r=0;r<4;r++)for(let y=0;y<H;y++)for(let x=0;x<W;x++) if(canPlace(items,item.type,x,y,r)) {
      const trial=[...items,{...item,x,y,rot:r}],p=profile(trial);
      const v=p.links.length*5+random(ctx)*1.2-(x+y)*.04;
      if(v>score){score=v;best={...item,x,y,rot:r};}
    }
    if(best)items.push(best);return !!best;
  }
  function generateEnemy(state) {
    const kind=Math.floor(random(state)*4),types=archetypes[kind],items=[];
    const count=2+Math.floor(state.round*.68);
    const sequence=[types[0],types[1]];
    for(let n=2;n<count;n++)sequence.push(types[Math.floor(random(state)*(state.round>8?8:state.round>4?6:5))]);
    if(state.round>=8)sequence[0]=kind===0?'windbow':kind===1?'trailmaul':kind===2?'emberstaff':'flintblade';
    for(let n=0;n<sequence.length;n++)placeBest(items,{uid:n+1,type:sequence[n],rot:0,x:null,y:null},state);
    return {kind,items};
  }
  function newGame(seed=Date.now()) {
    const n=seedNumber(seed),s={version:VERSION,seed:n,rng:n,nextId:1,round:1,wins:0,draws:0,gold:12,phase:'shop',items:[],shop:[],enemy:null,history:[],report:null};
    addItem(s,'knife',1,1);addItem(s,'water',4,1);addItem(s,'stone',2,2,2);addItem(s,'berry',4,3);
    fillShop(s); s.shop[0]={type:'staff',locked:false};s.shop[1]={type:'resin',locked:false};s.shop[2]={type:'herb',locked:false};s.shop[3]={type:'buckler',locked:false};
    s.enemy=generateEnemy(s);return s;
  }
  function setReserve(state,uid) {
    if(state.phase!=='shop')return false;
    const item=state.items.find(i=>i.uid===uid&&i.x!==null&&ITEMS[i.type].tag==='weapon');
    if(!item)return false;
    const active=item.reserve===true;
    for(const i of state.items)delete i.reserve;
    if(!active)item.reserve=true;
    return true;
  }
  // Preserve enough stamina for the selected weapon at its next ready tick.
  // It still pays full cost, so a faster main arm can starve a slower one.
  function swings(p,a,t,onSwing) {
    const priority=p.reserve?p.weapons.findIndex(w=>w.uid===p.reserve):-1;
    for(let i=0;i<p.weapons.length;i++)if(t+1e-7>=a.next[i]) {
      const w=p.weapons[i];
      let keep=0;
      if(priority>=0&&priority!==i) {
        const ticks=Math.max(0,Math.ceil((a.next[priority]-t)*10-1e-7));
        keep=Math.max(0,p.weapons[priority].cost-p.regen*ticks*.1);
      }
      if(a.stamina+1e-7<w.cost+keep){a.starved++;continue;}
      a.stamina-=w.cost;
      a.next[i]=t+w.cooldown;
      onSwing(w);
    }
  }
  function drill(profile,priority=profile.reserve) {
    const p={...profile,reserve:priority};
    const a={stamina:p.capacity,next:p.weapons.map(w=>w.cooldown),starved:0};
    const counts=Object.fromEntries(p.weapons.map(w=>[w.uid,0]));
    for(let tick=1;tick<=120;tick++){
      a.stamina=Math.min(p.capacity,a.stamina+p.regen*.1);
      swings(p,a,tick/10,w=>counts[w.uid]++);
    }
    return counts;
  }
  function fight(playerItems,enemyItems,round=1,seed=1,options={}) {
    const ctx={rng:seedNumber(seed)},profiles=[profile(playerItems,round,options.playerStars!==false),profile(enemyItems,round)];
    const actors=profiles.map(p=>({hp:p.hp,shield:p.shield,stamina:p.capacity,poison:0,attacks:0,damage:0,healing:0,starved:0,next:p.weapons.map(w=>w.cooldown),healNext:p.healers.map(w=>w.period),perItem:{}}));
    const events=[],frames=[];
    const snap=t=>frames.push({t,actors:actors.map(a=>({hp:Math.max(0,+a.hp.toFixed(1)),shield:Math.max(0,+a.shield.toFixed(1)),stamina:+a.stamina.toFixed(1),poison:a.poison}))});
    function hurt(target,amount,pierce=0) {const a=actors[target],before=Math.max(0,a.hp),direct=amount*pierce,blocked=Math.min(a.shield,amount-direct); a.shield-=blocked;a.hp-=amount-blocked;return Math.min(before,amount-blocked);}
    snap(0);let end=65;
    for(let tick=1;tick<=650;tick++) {
      const t=tick/10,queued=[];
      for(let side=0;side<2;side++) {
        const a=actors[side],p=profiles[side]; a.stamina=Math.min(p.capacity,a.stamina+p.regen*.1);
        for(let i=0;i<p.healers.length;i++)if(t+1e-7>=a.healNext[i]) {const h=p.healers[i],heal=Math.max(0,Math.min(h.heal,p.hp-a.hp));a.hp+=heal;a.healing+=heal;a.poison=Math.max(0,a.poison-(h.cleanse||0));a.healNext[i]+=h.period;if(heal)events.push({t,side,type:'heal',item:h.type,amount:heal});}
        swings(p,a,t,w=>{
          const critical=random(ctx)<w.crit;
          queued.push({side,w,damage:w.damage*(critical?1.6:1),critical});
        });
      }
      // Both sides commit attacks before applying them: simultaneous knockouts are draws.
      for(const {side,w,damage,critical} of queued) {
        const dealt=hurt(1-side,damage,w.pierce||0),a=actors[side],other=actors[1-side];a.damage+=dealt;a.attacks++;a.perItem[w.uid]=(a.perItem[w.uid]||0)+dealt;
        other.poison+=w.poison||0;if(profiles[1-side].reflect){const reflected=hurt(side,profiles[1-side].reflect,1);other.damage+=reflected;events.push({t,side:1-side,type:'reflect',amount:reflected});}
        events.push({t,side,type:critical?'critical':'hit',item:w.type,amount:+damage.toFixed(1),health:+dealt.toFixed(1)});
      }
      if(tick%10===0)for(let side=0;side<2;side++) {
        const a=actors[side];if(a.poison){actors[1-side].damage+=Math.min(Math.max(0,a.hp),a.poison);a.hp-=a.poison;events.push({t,side,type:'poison',amount:a.poison});a.poison=Math.max(0,a.poison-1);}
        if(t>=45){const amount=(t-44)*2;a.hp-=amount;events.push({t,side,type:'fatigue',amount});}
      }
      if(tick%5===0||actors.some(a=>a.hp<=0))snap(t);
      if(actors.some(a=>a.hp<=0)){end=t;break;}
    }
    const dead=actors.map(a=>a.hp<=0),winner=dead[0]&&dead[1]?'draw':dead[1]?'win':dead[0]?'loss':'draw';
    return {winner,duration:end,profiles,stats:actors.map(a=>({hp:Math.max(0,+a.hp.toFixed(1)),damage:+a.damage.toFixed(1),healing:+a.healing.toFixed(1),attacks:a.attacks,starved:+(a.starved*.1).toFixed(1),perItem:a.perItem})),events,frames};
  }
  function runRound(state) {
    if(state.phase!=='shop')return {ok:false,error:'phase'};
    if(!profile(state.items,state.round).weapons.length)return {ok:false,error:'weaponRequired'};
    const battleSeed=(random(state)*4294967296)>>>0;
    const report=fight(state.items,state.enemy.items,state.round,battleSeed);
    const baseline=fight(state.items,state.enemy.items,state.round,battleSeed,{playerStars:false});
    report.baseline={winner:baseline.winner,damage:baseline.stats[0].damage};
    state.report=report;state.phase='report';if(report.winner==='win')state.wins++;if(report.winner==='draw')state.draws++;
    state.history.push({round:state.round,winner:report.winner,duration:report.duration});return {ok:true,report};
  }
  function nextRound(state) {
    if(state.phase!=='report')return {ok:false,error:'phase'};
    if(!validGold(state.gold))return {ok:false,error:'gold'};
    if(state.round===ROUNDS){state.phase='finished';return {ok:true,finished:true,victory:state.wins>=TARGET};}
    const gold=balanceAfter(state,8+Math.floor(state.round/4)+(state.report.winner==='win'?3:state.report.winner==='draw'?1:0));if(gold===null)return {ok:false,error:'gold'};
    state.gold=gold;
    state.round++;state.report=null;state.phase='shop';fillShop(state);state.enemy=generateEnemy(state);return {ok:true};
  }
  function validateItems(items,limit=38) {
    if(!Array.isArray(items)||items.length>limit)return false;
    if(items.filter(i=>i?.reserve===true).length>1)return false;
    for(const i of items)if(i?.reserve!==undefined&&(i.reserve!==true||i.x===null||itemDefinition(i.type)?.tag!=='weapon'))return false;
    const seen=new Set(),placed=[];
    for(const i of items){if(!i||!isItemType(i.type)||!integer(i.uid,1,1000000)||seen.has(i.uid)||!integer(i.rot,0,3))return false;seen.add(i.uid);
      if(i.x===null){if(i.y!==null)return false;}else {if(!canPlace(placed,i.type,i.x,i.y,i.rot))return false;placed.push(i);}}
    return items.filter(i=>i.x===null).length<=8;
  }
  function validate(s) {
    if(!s||s.version!==VERSION||!integer(s.seed,1,4294967295)||!integer(s.rng,1,4294967295)||!integer(s.round,1,16)||!validGold(s.gold)||!integer(s.nextId,1,1000000))return false;
    if(!['shop','report','finished'].includes(s.phase)||!integer(s.wins,0,16)||!integer(s.draws,0,16)||!validateItems(s.items)||s.items.some(i=>i.uid>=s.nextId))return false;
    if(!Array.isArray(s.shop)||s.shop.length!==4||s.shop.some(o=>o!==null&&(!o||!isItemType(o.type)||typeof o.locked!=='boolean')))return false;
    if(!s.enemy||!integer(s.enemy.kind,0,3)||!validateItems(s.enemy.items,30)||s.enemy.items.some(i=>i.x===null))return false;
    const expected=s.phase==='shop'?s.round-1:s.round;
    if(!Array.isArray(s.history)||s.history.length!==expected||s.history.some((h,i)=>!h||h.round!==i+1||!['win','loss','draw'].includes(h.winner)||!Number.isFinite(h.duration)||h.duration<0||h.duration>65))return false;
    if(s.wins!==s.history.filter(h=>h.winner==='win').length||s.draws!==s.history.filter(h=>h.winner==='draw').length||(s.phase==='finished'&&s.round!==16))return false;
    if(s.phase==='shop')return s.report===null;
    const r=s.report;
    if(!r||r.winner!==s.history.at(-1).winner||!Array.isArray(r.frames)||!r.frames.length||r.frames.length>132||!Array.isArray(r.events)||r.events.length>6000||!Array.isArray(r.stats)||r.stats.length!==2||!Array.isArray(r.profiles)||r.profiles.length!==2||!Number.isFinite(r.duration)||r.duration<=0||r.duration>65)return false;
    if(r.frames.some(f=>!f||!Number.isFinite(f.t)||!Array.isArray(f.actors)||f.actors.length!==2||f.actors.some(a=>!a||!['hp','shield','stamina','poison'].every(k=>Number.isFinite(a[k])&&a[k]>=0))))return false;
    if(r.stats.some(a=>!a||!['hp','damage','healing','attacks','starved'].every(k=>Number.isFinite(a[k])&&a[k]>=0)))return false;
    if(!r.baseline||!['win','loss','draw'].includes(r.baseline.winner)||!Number.isFinite(r.baseline.damage)||r.baseline.damage<0)return false;
    if(r.events.some(e=>!e||!Number.isFinite(e.t)||!integer(e.side,0,1)||!['hit','critical','heal','poison','fatigue','reflect'].includes(e.type)||!Number.isFinite(e.amount)||
      (Object.hasOwn(e,'item')&&!isItemType(e.item))||(['hit','critical','heal'].includes(e.type)&&!isItemType(e.item))))return false;
    // Derived profiles are rebuilt; persisted profile internals never become executable game state.
    r.profiles=[profile(s.items,s.round),profile(s.enemy.items,s.round)];return true;
  }
  function serialize(s){if(!validate(clone(s)))throw new Error('invalid state');return JSON.stringify(s);}
  function restore(raw,fallbackSeed=Date.now()){try{if(typeof raw!=='string'||raw.length>1000000)throw new Error('save');const s=JSON.parse(raw);if(!validate(s))throw new Error('save');return {state:s,recovered:false};}catch{return {state:newGame(fallbackSeed),recovered:!!raw};}}
  return Object.freeze({W,H,ROUNDS,TARGET,VERSION,ITEMS,RECIPES,newGame,geometry,cells,at,canPlace,move,adjacent,links,profile,setReserve,drill,buy,sell,refresh,lock,craftable,craft,fight,runRound,nextRound,validate,serialize,restore,seedNumber,generateEnemy});
});
