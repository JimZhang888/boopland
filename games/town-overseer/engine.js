(function (root) {
  'use strict';
  const TYPES = ['farm', 'saw', 'workshop', 'camp', 'tower', 'repair', 'park'];
  const COST = { farm: {}, saw: {}, workshop: {wood:2}, camp:{food:2,tools:1}, tower:{wood:1}, repair:{food:1,wood:1}, park:{} };
  const PERIOD = {farm:3,saw:3.5,workshop:4,camp:5,tower:2,repair:4,park:Infinity};
  const SCENARIOS = [ {waves:3,wall:24,gap:4,count:4}, {waves:4,wall:26,gap:3.6,count:5}, {waves:5,wall:28,gap:3.2,count:6}, {waves:6,wall:26,gap:2.9,count:6} ];
  const ENEMY = {scout:{hp:8,speed:.040,damage:2,armor:0},runner:{hp:7,speed:.070,damage:2,armor:0},brute:{hp:19,speed:.026,damage:3,armor:.3},ram:{hp:30,speed:.020,damage:5,armor:.15}};
  const UPGRADES = ['wide','harvest','craft','veteran','walls','supply'];
  function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
  function create(scene=0,seed=Date.now(),daily=false) {
    const cfg=SCENARIOS[scene]||SCENARIOS[0];
    const layout=['farm','farm','park','saw','saw','farm','workshop','workshop','saw','park','park','camp','camp','tower','tower','repair','park','repair','park','park'];
    const s={version:1,scene,seed:seed>>>0,rng:seed>>>0,phase:'ready',wave:1,time:0,clock:32,spawnClock:0,spawned:0,kills:0,nextId:1,wall:cfg.wall,maxWall:cfg.wall,resources:{food:8,wood:8,tools:2,guards:2},gaze:{x:0,y:0,w:2,h:2},tiles:layout.map(type=>({type,progress:0})),enemies:[],upgrades:{wide:0,harvest:0,craft:0,veteran:0,walls:0,supply:0},offers:[],swaps:2,events:[],ledger:{made:{food:0,wood:0,tools:0,guards:0},spent:{food:0,wood:0,tools:0,guards:0}},initial:{food:8,wood:8,tools:2,guards:2},guardWear:0,completed:0};
    if(scene===1) [s.tiles[0],s.tiles[14]]=[s.tiles[14],s.tiles[0]];
    if(scene===2) [s.tiles[1],s.tiles[16]]=[s.tiles[16],s.tiles[1]];
    if(daily) s.swaps=4;
    if(scene===3||daily) for(let i=s.tiles.length-1;i>0;i--){const j=Math.floor(random(s)*(i+1));[s.tiles[i],s.tiles[j]]=[s.tiles[j],s.tiles[i]];}
    return s;
  }
  function active(s,i){
    if(s.post===i)return true;
    if(Number.isInteger(s.post)&&!inFrame(s,s.post)&&i===(s.gaze.y+1)*5+s.gaze.x+s.gaze.w-1)return false;
    return inFrame(s,i);
  }
  function assign(s,i){
    if(s.phase!=='running')return false;
    if(i===null){delete s.post;return true;}
    if(!Number.isInteger(i)||!s.tiles[i]||s.tiles[i].type==='park')return false;
    s.post=i;return true;
  }
  function inFrame(s,i){const x=i%5,y=Math.floor(i/5),g=s.gaze;return x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h;}
  function focus(s,x,y){if(!['running','ready','reward','paused'].includes(s.phase))return false;s.gaze.x=Math.max(0,Math.min(5-s.gaze.w,Math.floor(x)));s.gaze.y=Math.max(0,Math.min(4-s.gaze.h,Math.floor(y)));return true;}
  function adjacent(s,i){const type=s.tiles[i].type,need={workshop:'saw',camp:'farm',tower:'camp',repair:'saw'}[type];return !!need&&s.tiles.some((t,j)=>t.type===need&&Math.abs(i%5-j%5)+Math.abs(Math.floor(i/5)-Math.floor(j/5))===1);}
  function period(s,i){return PERIOD[s.tiles[i].type]/(adjacent(s,i)?1.25:1)/(['workshop','camp'].includes(s.tiles[i].type)?Math.pow(1.3,s.upgrades.craft):1);}
  function change(s,key,amount){s.resources[key]+=amount;s.ledger[amount<0?'spent':'made'][key]+=Math.abs(amount);}
  function pay(s,cost){if(Object.keys(cost).some(k=>s.resources[k]<cost[k]))return false;for(const k in cost)change(s,k,-cost[k]);return true;}
  function possible(s,type){if(type==='park')return false;if(type==='tower'&&!s.enemies.length)return false;if(type==='repair'&&s.wall>=s.maxWall)return false;if(type==='camp'&&s.resources.guards>=10)return false;return Object.keys(COST[type]).every(k=>s.resources[k]>=COST[type][k]);}
  function production(s,i){const type=s.tiles[i].type;if(!possible(s,type)||!pay(s,COST[type]))return false;
    if(type==='farm')change(s,'food',3+(s.upgrades.harvest?1:0));
    if(type==='saw')change(s,'wood',3+(s.upgrades.harvest?1:0));
    if(type==='workshop')change(s,'tools',2);
    if(type==='camp')change(s,'guards',1);
    if(type==='tower'){const e=s.enemies.reduce((a,b)=>a.pos>b.pos?a:b);e.hp-=4.5;}
    if(type==='repair')s.wall=Math.min(s.maxWall,s.wall+2);
    return true;
  }
  function totalEnemies(s){return SCENARIOS[s.scene].count+s.wave*2;}
  function enemyType(s,n){if(s.scene>=2&&s.wave>=3&&n%5===4)return 'ram';if(s.scene>=1&&s.wave>=2&&n%3===2)return 'brute';if((s.scene>=1||s.wave>=2)&&n%3===1)return 'runner';return 'scout';}
  function start(s){if(s.phase==='ready'){s.phase='running';return true;}return false;}
  function pause(s){if(s.phase==='running'){s.phase='paused';return true;}return false;}
  function resume(s){if(s.phase==='paused'){s.phase='running';return true;}return false;}
  function swap(s,a,b){if(!['ready','reward'].includes(s.phase)||s.swaps<1||a===b||![a,b].every(i=>Number.isInteger(i)&&i>=0&&i<20))return false;[s.tiles[a],s.tiles[b]]=[s.tiles[b],s.tiles[a]];s.swaps--;return true;}
  function reward(s){delete s.post;s.completed=s.wave;if(s.wave===SCENARIOS[s.scene].waves){s.phase='won';return;}s.phase='reward';s.swaps=2;let opts=UPGRADES.filter(k=>['supply','walls','craft'].includes(k)||!s.upgrades[k]);const count=Math.min(3,opts.length);s.offers=[];while(s.offers.length<count){const at=Math.floor(random(s)*opts.length);s.offers.push(opts.splice(at,1)[0]);}}
  function choose(s,key){if(s.phase!=='reward'||!s.offers.includes(key))return false;s.upgrades[key]++;if(key==='wide'){s.gaze.w=3;focus(s,s.gaze.x,s.gaze.y);}if(key==='walls'){s.maxWall+=10;s.wall=Math.min(s.maxWall,s.wall+10);}if(key==='supply'){change(s,'food',12);change(s,'wood',12);change(s,'tools',4);s.wall=Math.min(s.maxWall,s.wall+4);}s.wave++;s.clock=18;s.spawnClock=0;s.spawned=0;s.offers=[];s.phase='ready';return true;}
  function step(s,dt){if(s.phase!=='running'||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.25);s.time+=dt;
    for(let i=0;i<20;i++){if(!active(s,i))continue;const t=s.tiles[i];if(!possible(s,t.type))continue;t.progress+=dt;const p=period(s,i);if(t.progress+1e-8>=p){if(production(s,i))t.progress=Math.max(0,t.progress-p);}}
    if(s.clock>0){s.clock=Math.max(0,s.clock-dt);}else{
      if(s.spawned<totalEnemies(s)){s.spawnClock-=dt;if(s.spawnClock<=0){const type=enemyType(s,s.spawned),base=ENEMY[type],hp=base.hp*(1+(s.wave-1)*.22)*(1+s.scene*.12);s.enemies.push({id:s.nextId++,type,hp,maxHp:hp,pos:0,attack:1.5});s.spawned++;s.spawnClock=SCENARIOS[s.scene].gap;}}
    }
    if(s.enemies.length){const front=s.enemies.reduce((a,b)=>a.pos>b.pos?a:b);front.hp-=s.resources.guards*.65*(s.upgrades.veteran?1.5:1)*(1-ENEMY[front.type].armor)*dt;}
    for(const e of s.enemies){if(e.hp<=0)continue;const base=ENEMY[e.type];e.pos=Math.min(1,e.pos+base.speed*dt);if(e.pos>=1){e.attack-=dt;if(e.attack<=0){e.attack+=2;const hit=base.damage;if(s.resources.guards>0){s.guardWear+=hit;while(s.guardWear>=5&&s.resources.guards>0){change(s,'guards',-1);s.guardWear-=5;}s.wall-=Math.ceil(hit/2);}else s.wall-=hit;}}}
    const defeated=s.enemies.filter(e=>e.hp<=0);s.kills+=defeated.length;
    // Every skirmish tires the standing guard. A stockpile alone cannot defend forever.
    s.guardWear+=defeated.reduce((n,e)=>n+(['ram','brute'].includes(e.type)?3:2),0);
    while(s.guardWear>=5&&s.resources.guards>0){change(s,'guards',-1);s.guardWear-=5;}
    if(!s.resources.guards)s.guardWear=0;s.enemies=s.enemies.filter(e=>e.hp>0);
    if(s.wall<=0){delete s.post;s.wall=0;s.phase='lost';return;}
    if(s.clock<=0&&s.spawned===totalEnemies(s)&&!s.enemies.length)reward(s);
  }
  function serialize(s){return JSON.stringify(s);}
  function restore(raw){try{const s=JSON.parse(raw);if(!s||s.version!==1||!Number.isInteger(s.scene)||s.scene<0||s.scene>3)return null;
    const num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
    if(!['ready','running','paused','reward','won','lost'].includes(s.phase)||!num(s.wave,1,SCENARIOS[s.scene].waves)||!Number.isInteger(s.wave)||!num(s.wall,0,100)||!num(s.maxWall,1,100)||s.wall>s.maxWall||!num(s.time,0,1e7)||!num(s.clock,0,32)||!num(s.spawnClock,-1,10)||!num(s.spawned,0,totalEnemies(s))||!num(s.kills,0,1000)||!num(s.nextId,1,1000)||!num(s.rng,0,4294967295)||!num(s.seed,0,4294967295)||!num(s.guardWear,0,10)||!num(s.completed,0,6)||!num(s.swaps,0,4))return null;
    if(!s.gaze||![2,3].includes(s.gaze.w)||s.gaze.h!==2||!Number.isInteger(s.gaze.x)||!Number.isInteger(s.gaze.y)||!num(s.gaze.x,0,5-s.gaze.w)||!num(s.gaze.y,0,2))return null;
    if(!Array.isArray(s.tiles)||s.tiles.length!==20||s.tiles.some(t=>!t||!TYPES.includes(t.type)||!num(t.progress,0,5)))return null;
    if(s.post!==undefined&&(!Number.isInteger(s.post)||!s.tiles[s.post]||s.tiles[s.post].type==='park'||!['running','paused'].includes(s.phase)))return null;
    if(!Array.isArray(s.enemies)||s.enemies.length>30||s.enemies.some(e=>!e||!ENEMY[e.type]||!num(e.id,1,1000)||!num(e.hp,0,100)||!num(e.maxHp,1,100)||!num(e.pos,0,1)||!num(e.attack,-.25,2)))return null;
    if(!s.upgrades||UPGRADES.some(k=>!Number.isInteger(s.upgrades[k])||!num(s.upgrades[k],0,['supply','walls','craft'].includes(k)?6:1))||!Array.isArray(s.offers)||s.offers.some(k=>!UPGRADES.includes(k))||new Set(s.offers).size!==s.offers.length)return null;
    if(s.phase==='reward'&&(s.offers.length<1||s.wave>=SCENARIOS[s.scene].waves))return null;
    for(const k of ['food','wood','tools','guards']){if(!num(s.resources?.[k],0,k==='guards'?10:1e7)||!Number.isInteger(s.resources[k])||!num(s.initial?.[k],0,10)||!num(s.ledger?.made?.[k],0,1e7)||!num(s.ledger?.spent?.[k],0,1e7)||s.resources[k]!==s.initial[k]+s.ledger.made[k]-s.ledger.spent[k])return null;}
    return s;
  }catch{return null;}}
  const api={TYPES,COST,PERIOD,SCENARIOS,ENEMY,UPGRADES,create,active,inFrame,assign,focus,adjacent,period,possible,step,start,pause,resume,swap,choose,totalEnemies,enemyType,serialize,restore};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TownEngine=Object.freeze(api);
})(typeof window==='undefined'?globalThis:window);
