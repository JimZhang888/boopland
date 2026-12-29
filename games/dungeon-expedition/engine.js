/* Paper City Dungeon — deterministic, DOM-free rules. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DungeonEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 23, H = 17, LAST = 15;
  const DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
  const ROLES = { guardian: { hp: 80, attack: 8, defense: 2, focus: 3, potions: 3, bombs: 2 }, scout: { hp: 64, attack: 10, defense: 1, focus: 4, potions: 3, bombs: 2 }, alchemist: { hp: 68, attack: 8, defense: 1, focus: 3, potions: 5, bombs: 4 } };
  const DIFFICULTIES = { gentle: { health: 1.25, enemy: 0.85, damage: 0.8 }, normal: { health: 1, enemy: 1, damage: 1 }, severe: { health: 1, enemy: 1.15, damage: 1.15 } };
  const index = (x,y) => y*W+x;
  const xy = i => ({ x:i%W, y:Math.floor(i/W) });
  const distance = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const inside = (x,y) => x>=0 && y>=0 && x<W && y<H;
  const walkable = (s,x,y) => inside(x,y) && s.map.tiles[index(x,y)]===1;
  const clone = x => JSON.parse(JSON.stringify(x));
  function random(s) { let n = s.rng >>> 0; n ^= n << 13; n ^= n >>> 17; n ^= n << 5; s.rng = n >>> 0; return s.rng / 4294967296; }
  function roll(s,a,b) { return a+Math.floor(random(s)*(b-a+1)); }
  function hash(value) { let n=2166136261; for (const c of String(value)) { n ^= c.charCodeAt(0); n=Math.imul(n,16777619); } return n>>>0; }
  function maxHP(s) { return Math.round(ROLES[s.role].hp*DIFFICULTIES[s.difficulty].health)+(s.player.level-1)*5+(s.floor-1)*2; }
  function stats(s) { return { attack:ROLES[s.role].attack+s.player.level-1+s.player.weapon*2+s.player.forge, defense:ROLES[s.role].defense+s.player.armor, maxHP:maxHP(s), maxFocus:ROLES[s.role].focus, maxPotions:s.role==='alchemist'?7:5, maxBombs:s.role==='alchemist'?5:3, heal:32+s.floor*2+(s.role==='alchemist'?12:0), bomb:23+s.floor*3 }; }
  function paths(map,start,seenOnly=false) {
    const dist=Array(W*H).fill(-1), prev=Array(W*H).fill(-1), queue=[start]; dist[start]=0;
    for(let k=0;k<queue.length;k++) { const i=queue[k], p=xy(i); for(const [dx,dy] of DIRS) { const x=p.x+dx,y=p.y+dy,j=index(x,y); if(inside(x,y)&&map.tiles[j]===1&&(!seenOnly||map.seen[j])&&dist[j]<0) { dist[j]=dist[i]+1; prev[j]=i; queue.push(j); } } }
    return {dist,prev,queue};
  }
  function log(s,key,values={}) { s.log.push({key,values}); if(s.log.length>8)s.log.shift(); }
  function generateFloor(s) {
    const tiles=Array(W*H).fill(0), rooms=[];
    // A jittered 3 x 2 room lattice, joined in a snake, guarantees connectivity.
    for(let row=0;row<2;row++) for(let col=0;col<3;col++) {
      const rw=roll(s,4,6),rh=roll(s,4,6),x=1+col*7+roll(s,0,6-rw),y=1+row*8+roll(s,0,6-rh);
      for(let yy=y;yy<y+rh;yy++)for(let xx=x;xx<x+rw;xx++)tiles[index(xx,yy)]=1;
      rooms.push({x:x+Math.floor(rw/2),y:y+Math.floor(rh/2)});
    }
    const order=[0,1,2,5,4,3];
    function corridor(a,b) { let x=a.x,y=a.y; const horizontal=random(s)<0.5; const lineX=()=>{while(x!==b.x){tiles[index(x,y)]=1;x+=Math.sign(b.x-x);}tiles[index(x,y)]=1;}; const lineY=()=>{while(y!==b.y){tiles[index(x,y)]=1;y+=Math.sign(b.y-y);}tiles[index(x,y)]=1;}; horizontal?(lineX(),lineY()):(lineY(),lineX()); }
    for(let i=1;i<order.length;i++)corridor(rooms[order[i-1]],rooms[order[i]]);
    // Occasional loop offers an alternative route without erasing the long path.
    if(s.floor%3===0)corridor(rooms[1],rooms[4]);
    const entry=index(rooms[0].x,rooms[0].y), map={w:W,h:H,tiles,entry,exit:0,camp:0,campUsed:false,seen:Array(W*H).fill(false)};
    const {dist,queue}=paths(map,entry); map.exit=queue.reduce((a,b)=>dist[a]>dist[b]?a:b,entry);
    const used=new Set([entry,map.exit]);
    const take=(predicate=()=>true)=>{ const options=queue.filter(i=>!used.has(i)&&predicate(i)); const i=options[roll(s,0,options.length-1)]; if(i===undefined)throw new Error('No placement'); used.add(i);return i; };
    map.camp=take(i=>dist[i]>6&&dist[i]<Math.max(...dist)*0.75);
    s.map=map;s.player.x=rooms[0].x;s.player.y=rooms[0].y;s.key=false;s.enemies=[];s.items=[];
    const scale=DIFFICULTIES[s.difficulty].enemy;
    const addEnemy=(type,pos)=>{ const f=s.floor; const spec={rat:[17+f*4,4+f,0],brute:[30+f*7,7+Math.floor(f*1.3),1],archer:[22+f*5,5+f,0],warden:[45+f*9,8+f,2],boss:[460,24,4]}[type]; const hp=Math.round(spec[0]*scale); s.enemies.push({id:'e'+s.enemies.length,type,...xy(pos),hp,maxHP:hp,attack:spec[1],defense:spec[2],intent:null,pattern:0}); };
    const guardian=take(i=>dist[i]>=Math.max(...dist)*0.67);
    addEnemy(s.floor===LAST?'boss':'warden',guardian);
    const count=5+Math.min(5,Math.floor(s.floor/3));
    for(let n=0;n<count;n++)addEnemy(n%3===0&&s.floor>=2?'archer':n%3===1?'brute':'rat',take(i=>dist[i]>6));
    const itemTypes=['gold','gold','potion','potion','bomb','chest','weapon','armor'];
    for(const type of itemTypes) { const pos=take(i=>dist[i]>3); s.items.push({id:'i'+s.items.length,type,...xy(pos),value:type==='weapon'||type==='armor'?Math.ceil(s.floor/2):type==='gold'?8+s.floor*2:1}); }
    reveal(s);log(s,'enter',{floor:s.floor});
  }
  function newGame(options={}) {
    const role=Object.hasOwn(ROLES,options.role)?options.role:'guardian',difficulty=Object.hasOwn(DIFFICULTIES,options.difficulty)?options.difficulty:'normal';
    const seed=String(options.seed===undefined?'paper-city':options.seed).slice(0,40)||'paper-city';
    const s={version:1,seed,rng:hash(seed)||1,role,difficulty,status:'playing',floor:1,turn:0,key:false,kills:0,goldSpent:0,log:[],player:{x:0,y:0,hp:0,level:1,xp:0,gold:0,potions:ROLES[role].potions,bombs:ROLES[role].bombs,weapon:0,armor:0,forge:0,focus:ROLES[role].focus},map:null,enemies:[],items:[]};
    s.player.hp=maxHP(s);generateFloor(s);return s;
  }
  function lineOfSight(s,a,b) {
    let x=a.x,y=a.y;const dx=Math.abs(b.x-x),dy=Math.abs(b.y-y),sx=x<b.x?1:-1,sy=y<b.y?1:-1;let err=dx-dy;
    while(x!==b.x||y!==b.y) { const e=2*err;if(e>-dy){err-=dy;x+=sx;}if(e<dx){err+=dx;y+=sy;}if(x===b.x&&y===b.y)return true;if(!walkable(s,x,y))return false; }return true;
  }
  function visible(s) { const result=Array(W*H).fill(false),p=s.player; for(let y=Math.max(0,p.y-6);y<=Math.min(H-1,p.y+6);y++)for(let x=Math.max(0,p.x-6);x<=Math.min(W-1,p.x+6);x++)if((x-p.x)**2+(y-p.y)**2<=36&&lineOfSight(s,p,{x,y}))result[index(x,y)]=true;return result; }
  function reveal(s) { const v=visible(s);s.map.seen=s.map.seen.map((seen,i)=>seen||v[i]); }
  function getEnemy(s,x,y) { return s.enemies.find(e=>e.x===x&&e.y===y); }
  function levelUp(s) { const p=s.player;while(p.xp>=12+p.level*6) {p.xp-=12+p.level*6;p.level++;p.hp=Math.min(maxHP(s),p.hp+18);log(s,'level',{level:p.level});} }
  function hit(s,e,amount) {
    const damage=Math.max(1,amount-e.defense);e.hp=Math.max(0,e.hp-damage);log(s,'hit',{enemy:e.type,damage});
    if(e.hp===0) { s.enemies=s.enemies.filter(a=>a.id!==e.id);s.kills++;const gold=e.type==='boss'?100:e.type==='warden'?14+s.floor:4+s.floor;s.player.gold+=gold;s.player.xp+=e.type==='warden'?12:e.type==='boss'?30:5;log(s,'defeat',{enemy:e.type,gold});levelUp(s);if(e.type==='warden'){s.key=true;log(s,'key');}if(e.type==='boss'){s.key=true;s.status='won';log(s,'won');} }
    return damage;
  }
  function collect(s) {
    const p=s.player,item=s.items.find(i=>i.x===p.x&&i.y===p.y);if(!item)return;
    s.items=s.items.filter(i=>i.id!==item.id);
    if(item.type==='gold')p.gold+=item.value;
    let overflow=false;const addSupply=key=>{const limit=key==='potions'?stats(s).maxPotions:stats(s).maxBombs;if(p[key]<limit)p[key]++;else{p.gold+=6;overflow=true;}};
    if(item.type==='potion')addSupply('potions');
    if(item.type==='bomb')addSupply('bombs');
    if(item.type==='chest'){p.gold+=12+s.floor*2;addSupply('potions');}
    if(item.type==='weapon'||item.type==='armor') { if(item.value>p[item.type])p[item.type]=item.value;else p.gold+=8; }
    log(s,'loot',{item:item.type,value:item.value});if(overflow)log(s,'packFull');
  }
  function dangerFor(s,e) {
    const p=s.player,coords=[];
    if(e.type==='archer')coords.push({x:p.x,y:p.y});
    else if(e.type==='boss') {
      const phase=e.hp>e.maxHP*0.66?1:e.hp>e.maxHP*0.33?2:3;
      if(e.pattern%3===0) {for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)coords.push({x:e.x+dx,y:e.y+dy});}
      else if(e.pattern%3===1) {for(let n=-4;n<=4;n++){coords.push({x:e.x+n,y:e.y});coords.push({x:e.x,y:e.y+n});}}
      else {coords.push({x:p.x,y:p.y});if(phase>=2)for(const [dx,dy]of DIRS)coords.push({x:p.x+dx,y:p.y+dy});if(phase===3)for(const dx of [-1,1])for(const dy of [-1,1])coords.push({x:p.x+dx,y:p.y+dy});}
    } else for(const[dx,dy]of DIRS)coords.push({x:e.x+dx,y:e.y+dy});
    return [...new Set(coords.filter(p=>walkable(s,p.x,p.y)).map(p=>index(p.x,p.y)))];
  }
  function enemyTurn(s,guarding) {
    const p=s.player,field=paths(s.map,index(p.x,p.y)).dist;
    for(const e of s.enemies) {
      if(s.status!=='playing')break;
      const d=distance(e,p),los=lineOfSight(s,e,p);
      if(e.intent) {
        if(e.intent.tiles.includes(index(p.x,p.y))) {let damage=Math.max(1,Math.round(e.attack*DIFFICULTIES[s.difficulty].damage)-stats(s).defense);if(guarding)damage=Math.max(1,Math.ceil(damage*0.35));p.hp=Math.max(0,p.hp-damage);log(s,'hurt',{enemy:e.type,damage});}
        e.intent=null;e.pattern++;if(p.hp===0){s.status='lost';log(s,'lost');}continue;
      }
      if((e.type==='archer'&&d<=5&&los)||(e.type==='boss'&&d<=5&&los)||(d===1)) {e.intent={tiles:dangerFor(s,e)};continue;}
      if(d>8||!los&&d>4)continue;
      const choices=DIRS.map(([dx,dy])=>({x:e.x+dx,y:e.y+dy})).filter(q=>walkable(s,q.x,q.y)&&distance(q,p)>0&&!getEnemy(s,q.x,q.y));
      choices.sort((a,b)=>field[index(a.x,a.y)]-field[index(b.x,b.y)]);
      if(choices.length&&field[index(choices[0].x,choices[0].y)]<field[index(e.x,e.y)]){e.x=choices[0].x;e.y=choices[0].y;}
    }
  }
  function vaults(s) {
    const p=s.player,here=index(p.x,p.y);
    if(s.status!=='playing'||p.focus<2||here===s.map.camp||here===s.map.exit)return [];
    const seen=visible(s),targets=[];
    for(const [dx,dy] of DIRS) {
      const x=p.x+dx*2,y=p.y+dy*2,mx=p.x+dx,my=p.y+dy;
      if(!walkable(s,mx,my)||!walkable(s,x,y)||!seen[index(x,y)]||getEnemy(s,x,y))continue;
      if(getEnemy(s,mx,my)?.type==='boss')continue;
      const danger=s.enemies.some(e=>seen[index(e.x,e.y)]&&e.intent?.tiles.includes(index(x,y)));
      targets.push({x,y,dx,dy,danger});
    }
    return targets;
  }
  function invalid(state,reason) { return {state,accepted:false,reason}; }
  function step(state,action) {
    if(state.status!=='playing')return invalid(state,'finished');
    if(!action||typeof action.type!=='string')return invalid(state,'invalid');
    const p=state.player,st=stats(state);let target=null;
    if(action.type==='move') {
      if(!DIRS.some(([x,y])=>x===action.dx&&y===action.dy))return invalid(state,'invalid');
      if(!walkable(state,p.x+action.dx,p.y+action.dy))return invalid(state,'wall');
    } else if(action.type==='vault') {
      if(p.focus<2)return invalid(state,'noFocus');
      if(!vaults(state).some(t=>t.dx===action.dx&&t.dy===action.dy))return invalid(state,'jumpPrompt');
    } else if(action.type==='potion') {if(!p.potions)return invalid(state,'noPotion');if(p.hp===st.maxHP)return invalid(state,'fullHealth');}
    else if(action.type==='bomb') {if(!p.bombs)return invalid(state,'noBomb');const v=visible(state);target=state.enemies.find(e=>e.id===action.target&&distance(p,e)<=4&&v[index(e.x,e.y)]);if(!target)return invalid(state,'noTarget');}
    else if(action.type==='sweep') {if(p.focus<2)return invalid(state,'noFocus');if(!state.enemies.some(e=>distance(e,p)===1))return invalid(state,'noAdjacent');}
    else if(action.type==='rest'||action.type==='forge') {if(index(p.x,p.y)!==state.map.camp)return invalid(state,'notCamp');if(state.map.campUsed)return invalid(state,'usedCamp');if(action.type==='rest'&&p.hp===st.maxHP)return invalid(state,'fullHealth');if(action.type==='forge'&&p.gold<18+state.floor*2)return invalid(state,'noGold');}
    else if(action.type==='descend') {if(index(p.x,p.y)!==state.map.exit)return invalid(state,'notStairs');if(!state.key)return invalid(state,'needKey');if(state.floor>=LAST)return invalid(state,'needBoss');}
    else if(action.type!=='guard')return invalid(state,'invalid');
    const s=clone(state),q=s.player;s.turn++;
    if(action.type==='move') {const x=q.x+action.dx,y=q.y+action.dy,e=getEnemy(s,x,y);if(e)hit(s,e,stats(s).attack);else{q.x=x;q.y=y;collect(s);}q.focus=Math.min(st.maxFocus,q.focus+1);}
    if(action.type==='vault'){q.x+=action.dx*2;q.y+=action.dy*2;q.focus-=2;collect(s);}
    if(action.type==='guard'){q.focus=Math.min(st.maxFocus,q.focus+1);log(s,'guard');}
    if(action.type==='potion'){q.potions--;const heal=Math.min(st.maxHP-q.hp,st.heal);q.hp+=heal;log(s,'heal',{amount:heal});}
    if(action.type==='bomb'){q.bombs--;const center={x:target.x,y:target.y};for(const e of [...s.enemies])if(distance(center,e)<=1)hit(s,e,st.bomb+e.defense);log(s,'bomb');}
    if(action.type==='sweep'){q.focus-=2;for(const e of [...s.enemies])if(distance(q,e)===1)hit(s,e,Math.ceil(st.attack*1.65)+e.defense);log(s,'sweep');}
    if(action.type==='rest'){s.map.campUsed=true;const heal=Math.min(st.maxHP-q.hp,Math.ceil(st.maxHP*0.55));q.hp+=heal;q.focus=st.maxFocus;log(s,'rest',{amount:heal});}
    if(action.type==='forge'){const cost=18+s.floor*2;q.gold-=cost;s.goldSpent+=cost;q.forge++;s.map.campUsed=true;log(s,'forge');}
    if(action.type==='descend'){s.floor++;q.hp=Math.min(maxHP(s),q.hp+12);q.focus=st.maxFocus;generateFloor(s);return {state:s,accepted:true,reason:null};}
    if(s.status==='playing')enemyTurn(s,action.type==='guard');reveal(s);return {state:s,accepted:true,reason:null};
  }
  function validate(s) {
    const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
    const point=p=>p&&int(p.x,0,W-1)&&int(p.y,0,H-1)&&s.map.tiles[index(p.x,p.y)]===1;
    try {
      if(!s||s.version!==1||!Object.hasOwn(ROLES,s.role)||!Object.hasOwn(DIFFICULTIES,s.difficulty)||!['playing','won','lost'].includes(s.status)||typeof s.seed!=='string'||!s.seed.length||s.seed.length>40||!int(s.rng,1,4294967295)||!int(s.floor,1,LAST)||!int(s.turn,0,10000000)||typeof s.key!=='boolean'||!int(s.kills,0,1000)||!int(s.goldSpent,0,100000))return false;
      const m=s.map,p=s.player;
      if(!m||m.w!==W||m.h!==H||!Array.isArray(m.tiles)||m.tiles.length!==W*H||!m.tiles.every(t=>t===0||t===1)||!Array.isArray(m.seen)||m.seen.length!==W*H||!m.seen.every(t=>typeof t==='boolean')||typeof m.campUsed!=='boolean')return false;
      for(const key of ['entry','exit','camp'])if(!int(m[key],0,W*H-1)||m.tiles[m[key]]!==1)return false;
      if(new Set([m.entry,m.exit,m.camp]).size!==3)return false;
      if(paths(m,m.entry).queue.length!==m.tiles.filter(t=>t===1).length)return false;
      if(!point(p)||!int(p.level,1,100)||!int(p.xp,0,12+p.level*6-1)||!int(p.hp,0,maxHP(s))||!int(p.gold,0,100000)||!int(p.potions,0,stats(s).maxPotions)||!int(p.bombs,0,stats(s).maxBombs)||!int(p.weapon,0,8)||!int(p.armor,0,8)||!int(p.forge,0,15)||!int(p.focus,0,ROLES[s.role].focus)||!m.seen[index(p.x,p.y)])return false;
      if((s.status==='lost')!==(p.hp===0)||s.status==='won'&&(s.floor!==LAST||!s.key))return false;
      if(!Array.isArray(s.enemies)||s.enemies.length>12||!Array.isArray(s.items)||s.items.length>8)return false;
      const occupied=new Set(),ids=new Set();let wardens=0,bosses=0;
      for(const e of s.enemies) {if(!point(e)||distance(e,p)===0||occupied.has(index(e.x,e.y))||typeof e.id!=='string'||ids.has(e.id)||!['rat','brute','archer','warden','boss'].includes(e.type)||!int(e.hp,1,1000)||!int(e.maxHP,e.hp,1000)||!int(e.attack,1,100)||!int(e.defense,0,20)||!int(e.pattern,0,10000000))return false;occupied.add(index(e.x,e.y));ids.add(e.id);if(e.type==='warden')wardens++;if(e.type==='boss')bosses++;if(e.intent!==null&&(!e.intent||!Array.isArray(e.intent.tiles)||e.intent.tiles.length>40||!e.intent.tiles.every(t=>int(t,0,W*H-1)&&m.tiles[t]===1)))return false;}
      if(s.floor===LAST?(wardens!==0||bosses!==(s.key?0:1)):(bosses!==0||wardens!==(s.key?0:1)))return false;
      const itemPos=new Set();ids.clear();for(const i of s.items){if(!point(i)||itemPos.has(index(i.x,i.y))||typeof i.id!=='string'||ids.has(i.id)||!['gold','potion','bomb','chest','weapon','armor'].includes(i.type)||!int(i.value,1,i.type==='weapon'||i.type==='armor'?8:100))return false;ids.add(i.id);itemPos.add(index(i.x,i.y));}
      if(!Array.isArray(s.log)||s.log.length>8||!s.log.every(e=>e&&['enter','level','hit','defeat','key','won','loot','hurt','lost','guard','heal','bomb','sweep','rest','forge','packFull'].includes(e.key)&&e.values&&typeof e.values==='object'&&!Array.isArray(e.values)&&Object.entries(e.values).every(([k,v])=>['floor','level','enemy','damage','gold','item','value','amount'].includes(k)&&(typeof v==='string'&&v.length<40||int(v,0,100000)))))return false;
      return true;
    } catch {return false;}
  }
  function serialize(s) {if(!validate(s))throw new Error('Invalid state');const payload=JSON.stringify(s);return JSON.stringify({version:1,payload,checksum:hash(payload)});}
  function deserialize(raw) {try{if(typeof raw!=='string'||raw.length>150000)return null;const pack=JSON.parse(raw);if(pack.version!==1||typeof pack.payload!=='string'||hash(pack.payload)!==pack.checksum)return null;const s=JSON.parse(pack.payload);return validate(s)?s:null;}catch{return null;}}
  return Object.freeze({W,H,LAST,DIRS,ROLES,DIFFICULTIES,index,xy,distance,walkable,paths,stats,visible,lineOfSight,newGame,vaults,step,validate,serialize,deserialize});
});
