/* Card Valley — deterministic, DOM-free rules. Shared by the browser and Node. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StackVillage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const DAY = 120, VERSION = 1;
  const TYPES = {
    villager:{group:'person',hp:5,attack:1}, guard:{group:'person',hp:9,attack:3}, ranger:{group:'person',hp:8,attack:4},
    meadow:{group:'place'}, forest:{group:'place'}, quarry:{group:'place'}, river:{group:'place'}, ruins:{group:'place'}, cave:{group:'place'},
    berry:{group:'food',food:1}, fish:{group:'food',food:2}, bread:{group:'food',food:3}, stew:{group:'food',food:5},
    seed:{group:'resource'}, fiber:{group:'resource'}, wood:{group:'resource'}, stone:{group:'resource'}, clay:{group:'resource'}, ore:{group:'resource'}, map:{group:'resource'}, herb:{group:'resource'}, crystal:{group:'resource'}, grain:{group:'resource'}, flour:{group:'resource'}, coal:{group:'resource'}, iron:{group:'resource'}, plank:{group:'resource'}, brick:{group:'resource'}, rope:{group:'resource'}, spear:{group:'tool'}, bow:{group:'tool'}, bandage:{group:'tool'}, lens:{group:'tool'},
    workbench:{group:'building'}, garden:{group:'building'}, mill:{group:'building'}, oven:{group:'building'}, smelter:{group:'building'}, hut:{group:'building'}, palisade:{group:'building'}, tower:{group:'building'}, beacon:{group:'building'},
    wolf:{group:'enemy',hp:5,attack:1}, raider:{group:'enemy',hp:9,attack:2}, wraith:{group:'enemy',hp:14,attack:3}
  };
  // 'person' is a catalyst: any living villager, guard or ranger may work.
  function r(id, need, consume, out, time, extra) { return Object.assign({id,need,consume,out,time},extra); }
  const RECIPES = [
    r('forage',{meadow:1,person:1},{},{berry:2,seed:1,fiber:1},18,{repeat:true}),
    r('logging',{forest:1,person:1},{},{wood:2},14,{repeat:true}),
    r('quarrying',{quarry:1,person:1},{},{stone:2},16,{repeat:true}),
    r('fishing',{river:1,person:1},{},{fish:1},18,{repeat:true}),
    r('explore',{ruins:1,person:1},{},{ore:1,clay:1,map:1},28,{effect:'explore'}),
    r('mining',{cave:1,person:1},{},{ore:2,crystal:1,coal:1},30),
    r('expedition',{map:1,person:1},{map:1},{herb:2,crystal:1,ore:2},24,{effect:'expedition'}),
    r('workbench',{wood:2,stone:1,person:1},{wood:2,stone:1},{workbench:1},20),
    r('planks',{workbench:1,wood:2,person:1},{wood:2},{plank:2},12),
    r('rope',{fiber:2,person:1},{fiber:2},{rope:1},12),
    r('garden',{wood:2,seed:1,person:1},{wood:2,seed:1},{garden:1},24),
    r('grow',{garden:1,seed:1,person:1},{seed:1},{grain:3,seed:1},20),
    r('mill',{plank:2,stone:2,person:1},{plank:2,stone:2},{mill:1},26),
    r('flour',{mill:1,grain:2,person:1},{grain:2},{flour:2},10),
    r('oven',{stone:3,clay:2,person:1},{stone:3,clay:2},{oven:1},24),
    r('bread',{oven:1,flour:1,wood:1,person:1},{flour:1,wood:1},{bread:2},14),
    r('stew',{oven:1,fish:1,herb:1,person:1},{fish:1,herb:1},{stew:2},18),
    r('bricks',{oven:1,clay:2,wood:1,person:1},{clay:2,wood:1},{brick:2},14),
    r('charcoal',{oven:1,wood:2,person:1},{wood:2},{coal:2},14),
    r('smelter',{brick:2,stone:2,person:1},{brick:2,stone:2},{smelter:1},28),
    r('iron',{smelter:1,ore:2,coal:1,person:1},{ore:2,coal:1},{iron:2},18),
    r('hut',{plank:2,rope:1,person:1},{plank:2,rope:1},{hut:1},24),
    r('recruit',{hut:1,bread:2,person:1},{bread:2},{villager:1},30,{effect:'recruit'}),
    r('spear',{workbench:1,plank:1,stone:1,person:1},{plank:1,stone:1},{spear:1},16),
    r('train',{spear:1,villager:1},{spear:1,villager:1},{guard:1},12),
    r('bow',{workbench:1,plank:1,rope:1,person:1},{plank:1,rope:1},{bow:1},16),
    r('ranger',{bow:1,guard:1},{bow:1,guard:1},{ranger:1},12),
    r('palisade',{wood:3,rope:1,person:1},{wood:3,rope:1},{palisade:1},24),
    r('tower',{plank:2,brick:2,person:1},{plank:2,brick:2},{tower:1},28),
    r('bandages',{herb:2,fiber:1,person:1},{herb:2,fiber:1},{bandage:2},10),
    r('heal',{bandage:1,person:1},{bandage:1},{},8,{effect:'heal'}),
    r('lens',{workbench:1,crystal:2,iron:1,person:1},{crystal:2,iron:1},{lens:1},26),
    r('beacon',{plank:3,iron:2,lens:1,person:1},{plank:3,iron:2,lens:1},{beacon:1},40)
  ];
  const RECIPE = Object.fromEntries(RECIPES.map(x=>[x.id,x]));
  const people = s => s.stacks.flatMap(x=>x.cards).filter(c=>TYPES[c.type].group==='person');
  const all = s => s.stacks.flatMap(x=>x.cards);
  const count = (s,t) => all(s).filter(c=>c.type===t).length;
  const capacity = s => Math.min(9,3+2*count(s,'hut'));
  const enemies = s => all(s).filter(c=>TYPES[c.type].group==='enemy');
  const needFood = s => people(s).length * ([5,9].includes(s.day) ? 3 : 2);
  const FOODS = Object.freeze(['berry','fish','bread','stew']);
  const availableFood = s => meal(s).available;
  function validRation(plan) {
    return record(plan) && (plan.first===''||FOODS.includes(plan.first)) && record(plan.keep) &&
      Object.entries(plan.keep).every(([t,n])=>FOODS.includes(t)&&integer(n,0,20000));
  }
  function setRation(s,plan) {
    if(s.status!=='playing'||!validRation(plan))return false;
    if(plan.first||Object.values(plan.keep).some(n=>n>0))s.ration={first:plan.first,keep:{...plan.keep}};
    else delete s.ration;
    return true;
  }
  // Both the supper preview and the night settlement use these exact unlocked cards.
  function meal(s,plan=s.ration||{first:'',keep:{}}) {
    const stock={},byType={},used={},cards=[],demand=needFood(s);
    for(const t of FOODS){byType[t]=[];used[t]=0;}
    for(const st of s.stacks)if(!st.job)for(const c of st.cards)if(TYPES[c.type].food)byType[c.type].push(c);
    let available=0,eaten=0;
    const order=plan.first?[plan.first,...FOODS.filter(t=>t!==plan.first)]:FOODS;
    for(const t of order){
      const row=byType[t],value=TYPES[t].food;
      stock[t]=row.length;
      const count=Math.max(0,row.length-(plan.keep[t]||0));
      available+=count*value;
      if(count&&eaten<demand){
        used[t]=Math.min(count,Math.ceil((demand-eaten)/value));
        eaten+=used[t]*value;
        cards.push(...row.sort((a,b)=>a.id-b.id).slice(0,used[t]));
      }
    }
    return {stock,used,cards,available,eaten,demand,missing:Math.max(0,demand-eaten)};
  }
  function random(s) {
    s.rng=(s.rng+0x6D2B79F5)>>>0;
    let t=s.rng; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  function makeCard(s,type) {
    const c={id:s.nextCard++,type};
    if (TYPES[type].hp) c.hp=TYPES[type].hp;
    if (TYPES[type].group==='enemy') c.raid=35;
    return c;
  }
  function storeCard(s,c,avoid) {
    const group=TYPES[c.type].group;
    const dest=group!=='enemy' && s.stacks.find(x=>x.id!==avoid&&!x.job&&x.cards.length>0&&x.cards.every(k=>k.type===c.type));
    if (dest) dest.cards.push(c);
    else s.stacks.push({id:s.nextStack++,cards:[c],job:null});
  }
  function add(s,type,n=1,produced=true) {
    for (let i=0;i<n;i++) storeCard(s,makeCard(s,type));
    if (produced) s.stats.produced[type]=(s.stats.produced[type]||0)+n;
  }
  function clean(s) { s.stacks=s.stacks.filter(x=>x.cards.length); }
  function note(s,key,values={}) {
    s.log.push({key,values,day:s.day});
    if(s.log.length>30) s.log.shift();
  }
  function create(seed=12345) {
    seed=Number(seed)>>>0;
    const s={version:VERSION,seed,rng:seed,nextCard:1,nextStack:1,day:1,time:0,paused:true,speed:1,status:'playing',mode:'story',reason:'',stacks:[],stats:{produced:{},explored:0,ruins:0,defeated:0,fed:0,hungry:0,quests:0},lastNight:null,log:[]};
    for (const t of ['meadow','forest','quarry','river','ruins']) add(s,t,1,false);
    add(s,'villager',3,false); add(s,'berry',8,false); add(s,'wood',2,false); add(s,'stone',1,false);
    note(s,'arrival');
    return s;
  }
  function fits(cards,needs,exact=false) {
    const slots={...needs};
    if(exact&&cards.length!==Object.values(slots).reduce((a,b)=>a+b,0)) return false;
    // Exact types before wildcard people, so promotion recipes cannot swallow a guard.
    for(const c of cards) {
      if(slots[c.type]>0) slots[c.type]--;
      else if(TYPES[c.type].group==='person'&&slots.person>0) slots.person--;
      else return false;
    }
    return true;
  }
  function combatFit(cards) {
    const a=cards.filter(c=>TYPES[c.type].group==='enemy').length;
    const p=cards.filter(c=>TYPES[c.type].group==='person').length;
    return a===1&&p>=1&&p<=3&&a+p===cards.length;
  }
  function candidates(cards) { return RECIPES.filter(r=>fits(cards,r.need)); }
  function canCombine(cards) {
    return combatFit(cards)||cards.every(c=>c.type===cards[0].type&&TYPES[c.type].group!=='enemy')||candidates(cards).length>0;
  }
  function startJob(s,stack) {
    if(combatFit(stack.cards)) {stack.job={recipe:'combat',remaining:3,total:3,repeat:false};return;}
    const r=RECIPES.find(r=>fits(stack.cards,r.need,true));
    if(!r) return;
    if(r.effect==='recruit'&&people(s).length+s.stacks.filter(x=>x.job?.recipe==='recruit').length>=capacity(s)) { note(s,'capacity');return; }
    stack.job={recipe:r.id,remaining:r.time,total:r.time,repeat:false};
  }
  function locate(s,cardId) { return s.stacks.find(x=>x.cards.some(c=>c.id===cardId)); }
  function previewMove(s,cardId,targetId=null) {
    if(s.status!=='playing') return {ok:false,error:'finished'};
    const source=locate(s,cardId), target=s.stacks.find(x=>x.id===targetId);
    if(!source) return {ok:false,error:'missing'};
    if(source.job) return {ok:false,error:'busy'};
    if(source===target) return {ok:false,error:'same'};
    const card=source.cards.find(c=>c.id===cardId);
    if(targetId!==null&&!target) return {ok:false,error:'missing'};
    if(target?.job&&!(target.job.recipe==='combat'&&TYPES[card.type].group==='person'&&combatFit([...target.cards,card]))) return {ok:false,error:'busy'};
    if(target&&!canCombine([...target.cards,card])) return {ok:false,error:'invalid'};
    return {ok:true,source,target,card};
  }
  function move(s,cardId,targetId=null) {
    const preview=previewMove(s,cardId,targetId);
    if(!preview.ok) return preview;
    const {source,target,card}=preview;
    source.cards.splice(source.cards.indexOf(card),1);
    if(target) { target.cards.push(card);if(!target.job)startJob(s,target); }
    else s.stacks.push({id:s.nextStack++,cards:[card],job:null});
    clean(s);
    return {ok:true};
  }
  function cancel(s,stackId) {
    const st=s.stacks.find(x=>x.id===stackId);
    if(!st?.job||st.job.recipe==='combat') return false;
    st.job=null;return true;
  }
  function repeat(s,stackId) {
    const st=s.stacks.find(x=>x.id===stackId);
    if(!st?.job||!RECIPE[st.job.recipe]?.repeat) return false;
    st.job.repeat=!st.job.repeat;return true;
  }
  function release(s,st) {
    const workers=st.cards.filter(c=>TYPES[c.type].group==='person');
    st.cards=st.cards.filter(c=>TYPES[c.type].group!=='person');
    for(const c of workers) storeCard(s,c,st.id);
    clean(s);
  }
  function finish(s,st) {
    const job=st.job, recipe=RECIPE[job.recipe], consume={...recipe.consume};
    st.cards=st.cards.filter(c=> {if(consume[c.type]>0){consume[c.type]--;return false;}return true;});
    for(const [t,n] of Object.entries(recipe.out)) add(s,t,n);
    if(recipe.effect==='heal') for(const c of st.cards) if(TYPES[c.type].group==='person') c.hp=Math.min(TYPES[c.type].hp,c.hp+4);
    if(recipe.effect==='explore') {
      s.stats.explored++;s.stats.ruins++;
      if(s.stats.ruins%3===0) {add(s,'crystal');if(!count(s,'cave'))add(s,'cave');note(s,'caveFound');}
    }
    if(recipe.effect==='expedition') {
      s.stats.explored++;
      if(random(s)<0.25) { add(s,'wolf',1,false);note(s,'ambush'); }
    }
    note(s,'crafted',{recipe:recipe.id});
    if(job.repeat&&recipe.repeat) st.job={...job,remaining:recipe.time};
    else {st.job=null;release(s,st);}
    clean(s);
  }
  function checkLoss(s) {
    if(!people(s).length) {s.status='lost';s.reason='people';s.paused=true;return true;}
    return false;
  }
  function battle(s,st) {
    const enemy=st.cards.find(c=>TYPES[c.type].group==='enemy');
    const team=st.cards.filter(c=>TYPES[c.type].group==='person');
    if(!enemy||!team.length) {st.job=null;return;}
    const damage=team.reduce((n,c)=>n+TYPES[c.type].attack,0)+Math.min(2,count(s,'tower'));
    const hit=Math.max(1,TYPES[enemy.type].attack-Math.min(1,count(s,'palisade')));
    // Simultaneous damage; the best-armoured fighter takes the blow.
    const front=team.slice().sort((a,b)=>TYPES[b.type].hp-TYPES[a.type].hp||a.id-b.id)[0];
    enemy.hp-=damage;front.hp-=hit;
    st.cards=st.cards.filter(c=>!TYPES[c.type].hp||c.hp>0);
    if(enemy.hp<=0) {
      s.stats.defeated++; note(s,'defeated',{type:enemy.type});
      const loot={wolf:{fish:2},raider:{iron:1},wraith:{crystal:2}}[enemy.type];
      for(const [t,n] of Object.entries(loot))add(s,t,n);
      st.job=null;release(s,st);
    } else if(!st.cards.some(c=>TYPES[c.type].group==='person')) {st.job=null;enemy.raid=10;}
    else st.job.remaining+=3;
    clean(s);checkLoss(s);
  }
  function raid(s,enemy) {
    const team=people(s);
    if(!team.length)return;
    const victim=team[Math.floor(random(s)*team.length)];
    victim.hp-=Math.max(1,TYPES[enemy.type].attack-Math.min(1,count(s,'palisade')));
    note(s,'raid',{type:enemy.type});
    if(victim.hp<=0) {
      const st=locate(s,victim.id);
      st.cards=st.cards.filter(c=>c.id!==victim.id);
      if(st.job?.recipe!=='combat'||!st.cards.some(c=>TYPES[c.type].group==='person')) st.job=null;
      clean(s);
    }
    checkLoss(s);
  }
  function quest(s,day=s.day) {
    const p=s.stats.produced, has=t=>count(s,t)>0, made=t=>(p[t]||0)>0;
    return [false,(p.wood||0)>=2&&(p.stone||0)>=2,made('workbench'),made('garden'),s.stats.defeated>=1,made('hut'),made('oven'),people(s).some(c=>c.type!=='villager'),(p.iron||0)>=2,s.stats.explored>=3,has('tower')||has('palisade'),made('lens'),has('beacon')&&people(s).length>=3&&enemies(s).length===0][day]||false;
  }
  const REWARDS=[null,{berry:4},{fiber:4},{seed:2},{bread:2},{berry:4},{grain:4},{bandage:2},{coal:2},{crystal:1},{bread:4},{iron:2},{}];
  function settle(s) {
    const day=s.day, demand=needFood(s), done=quest(s), reward=s.mode==='story'&&done?REWARDS[day]||{}:{};
    const {cards,eaten,missing}=meal(s);
    delete s.ration; // A reserve is a one-night decision.
    for(const c of cards) {
      const st=locate(s,c.id);st.cards=st.cards.filter(k=>k.id!==c.id);
    }
    if(missing>0) {
      s.stats.hungry++;
      const damage=Math.ceil(missing/Math.max(1,people(s).length));
      for(const c of people(s))c.hp-=damage;
      for(const st of s.stacks) {
        st.cards=st.cards.filter(c=>!TYPES[c.type].hp||c.hp>0);
        if(st.job&&(st.job.recipe==='combat'?!combatFit(st.cards):!fits(st.cards,RECIPE[st.job.recipe].need,true)))st.job=null;
      }
    } else {s.stats.fed++;for(const c of people(s))c.hp=Math.min(TYPES[c.type].hp,c.hp+1);}
    clean(s);
    if(s.mode==='story'&&done)s.stats.quests++;
    for(const [t,n] of Object.entries(reward))add(s,t,n);
    s.lastNight={day,demand,eaten,missing,quest:done,reward};s.paused=true;
    note(s,missing?'hungry':'night',{amount:missing||demand});
    if(checkLoss(s))return;
    if(s.mode==='story'&&day===12) {
      if(count(s,'beacon')&&people(s).length>=3&&!enemies(s).length) {s.status='won';s.reason='beacon';}
      else {s.status='lost';s.reason=!count(s,'beacon')?'beacon':people(s).length<3?'population':'enemies';}
      return;
    }
    s.day++;s.time=0;
    const wave={4:['wolf'],7:['raider'],10:['raider','raider'],12:['wraith','wolf']}[s.day] || (s.mode==='free'&&s.day%3===0?['raider','wraith']:[]);
    for(const type of wave)add(s,type,1,false);
    if(wave.length)note(s,'incoming',{count:wave.length});
  }
  function tick(s,seconds) {
    if(s.paused||s.status!=='playing'||!Number.isFinite(seconds)||seconds<=0)return s;
    let left=Math.min(seconds,3600)*s.speed;
    while(left>1e-8&&!s.paused&&s.status==='playing') {
      const deadlines=s.stacks.flatMap(st=>st.job?[st.job.remaining]:st.cards.filter(c=>TYPES[c.type].group==='enemy').map(c=>c.raid));
      const step=Math.min(1,left,DAY-s.time,...deadlines);left-=step;s.time+=step;
      for(const st of [...s.stacks]) {
        if(st.job) {
          st.job.remaining-=step;
          if(st.job.remaining<=1e-8) {if(st.job.recipe==='combat')battle(s,st);else finish(s,st);}
        } else {
          for(const c of st.cards)if(TYPES[c.type].group==='enemy') {c.raid-=step;if(c.raid<=0){raid(s,c);c.raid+=10;}}
        }
        if(s.status!=='playing')break;
      }
      if(s.status==='playing'&&s.time>=DAY-1e-8)settle(s);
    }
    return s;
  }
  function pause(s,value=!s.paused) {if(s.status==='playing')s.paused=Boolean(value);}
  function speed(s,value) {if([1,2,4].includes(value))s.speed=value;}
  function free(s) {if(s.status!=='won')return false;s.status='playing';s.mode='free';s.day=13;s.time=0;s.paused=true;s.lastNight=null;return true;}
  function snapshot(s) {return JSON.stringify(s);}
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  // Object.hasOwn and property access coerce keys. Reject non-string identifiers
  // before either operation so e.g. ['meadow'] cannot masquerade as 'meadow'.
  const ownId=(dictionary,id)=>typeof id==='string'&&Object.hasOwn(dictionary,id);
  const enumId=(id,values)=>typeof id==='string'&&values.includes(id);
  const LOG_KEYS={arrival:true,capacity:true,crafted:true,caveFound:true,ambush:true,defeated:true,raid:true,night:true,hungry:true,incoming:true};
  function validate(s) {
    if(!record(s)||s.version!==VERSION||!integer(s.seed,0,4294967295)||!integer(s.rng,0,4294967295)||!integer(s.day,1,9999)||!Number.isFinite(s.time)||s.time<0||s.time>DAY||!enumId(s.status,['playing','won','lost'])||!enumId(s.mode,['story','free'])||typeof s.paused!=='boolean'||![1,2,4].includes(s.speed)||!enumId(s.reason,['','people','beacon','population','enemies']))return false;
    if(s.ration!==undefined&&!validRation(s.ration))return false;
    if(s.mode==='story'&&s.day>12||s.mode==='free'&&s.day<13||s.status==='playing'&&s.time>=DAY)return false;
    if(!integer(s.nextCard,1,1e9)||!integer(s.nextStack,1,1e9)||!Array.isArray(s.stacks)||s.stacks.length>5000)return false;
    const ids=new Set(),stIds=new Set();let total=0;
    for(const st of s.stacks) {
      if(!record(st)||!integer(st.id,1,s.nextStack-1)||stIds.has(st.id)||!Array.isArray(st.cards)||!st.cards.length||st.cards.length>20000)return false;
      stIds.add(st.id);
      for(const c of st.cards) {
        if(!record(c)||!ownId(TYPES,c.type)||!integer(c.id,1,s.nextCard-1)||ids.has(c.id))return false;
        ids.add(c.id);total++;
        if(TYPES[c.type].hp&&(!Number.isFinite(c.hp)||c.hp<=0||c.hp>TYPES[c.type].hp))return false;
        if(TYPES[c.type].group==='enemy'&&(!Number.isFinite(c.raid)||c.raid<=0||c.raid>35))return false;
      }
      if(st.job) {
        const j=st.job;
        if(!record(j)||typeof j.recipe!=='string'||(j.recipe!=='combat'&&!ownId(RECIPE,j.recipe)))return false;
        const recipe=j.recipe==='combat'?null:RECIPE[j.recipe];
        if(!Number.isFinite(j.remaining)||j.remaining<=0||j.total!==(recipe?recipe.time:3)||j.remaining>j.total||typeof j.repeat!=='boolean')return false;
        if(j.recipe==='combat'?!combatFit(st.cards):!fits(st.cards,recipe.need,true))return false;
        if(j.repeat&&!recipe?.repeat)return false;
      } else if(st.job!==null)return false;
    }
    if(total>20000||!record(s.stats)||!record(s.stats.produced))return false;
    for(const [t,n] of Object.entries(s.stats.produced))if(!ownId(TYPES,t)||!integer(n,0,1e9))return false;
    for(const t of ['explored','ruins','defeated','fed','hungry','quests'])if(!integer(s.stats[t],0,1e9))return false;
    if(!Array.isArray(s.log)||s.log.length>30)return false;
    for(const x of s.log) {
      if(!record(x)||!ownId(LOG_KEYS,x.key)||!integer(x.day,1,9999)||!record(x.values))return false;
      if((x.key==='crafted'||Object.hasOwn(x.values,'recipe'))&&!ownId(RECIPE,x.values.recipe))return false;
      if((x.key==='defeated'||x.key==='raid'||Object.hasOwn(x.values,'type'))&&!ownId(TYPES,x.values.type))return false;
    }
    if(s.lastNight!==null) {
      const n=s.lastNight;
      if(!record(n)||!integer(n.day,1,s.day)||!['demand','eaten','missing'].every(k=>integer(n[k],0,100000))||typeof n.quest!=='boolean'||!record(n.reward)||Object.entries(n.reward).some(([t,v])=>!ownId(TYPES,t)||!integer(v,0,100)))return false;
    }
    if(s.status==='playing'&&!people(s).length)return false;
    if(s.status==='won'&&(s.day!==12||s.mode!=='story'||!count(s,'beacon')||people(s).length<3||enemies(s).length))return false;
    return true;
  }
  function restore(raw,seed=12345) {
    try {if(typeof raw!=='string'||raw.length>4000000)throw Error();const s=JSON.parse(raw);if(!validate(s))throw Error();s.paused=true;return {ok:true,state:s};}
    catch {return {ok:false,state:create(seed)};}
  }
  return Object.freeze({DAY,VERSION,TYPES,RECIPES,RECIPE,create,previewMove,move,cancel,repeat,tick,pause,speed,free,snapshot,restore,validate,people,enemies,count,capacity,needFood,availableFood,FOODS,meal,setRation,candidates,locate,quest});
});
