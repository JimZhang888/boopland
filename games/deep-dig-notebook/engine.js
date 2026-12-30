(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DeepDig = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 19, HEIGHT = 65, DEFAULT_SEED = 1642026, VERSION = 2;
  const RELICS = [{x:4,y:14},{x:14,y:30},{x:5,y:46},{x:13,y:62}];
  const PRICES = {drill:[90,240,520], battery:[45,125,280], bag:[40,110,250]};
  const REWARDS = [25,35,50,40,50,80,65,80,120,90,100,180];
  const VALUES = [9,19,34,58];
  const DIRS = [[0,-1],[-1,0],[1,0],[0,1]];
  const index = (x,y) => y * WIDTH + x;
  const zone = y => Math.min(3, Math.max(0, Math.floor((y - 1) / 16)));
  function random(seed) {
    let n = seed >>> 0;
    return function () { n += 0x6D2B79F5; let t = n; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function markers(seed,expedition) {
    if(!expedition)return RELICS;
    const pick=random(seed^0x51eaf);
    return RELICS.map((_,z)=>({x:2+Math.floor(pick()*15),y:z*16+12+Math.floor(pick()*4)}));
  }
  // A winding soft vein crosses two basalt shelves. Each shelf has three
  // entrances or more, and every other row is open to horizontal excavation.
  function expeditionTerrain(cells,seed) {
    const rand=random(seed^0x7cab3);
    const roll=n=>Math.floor(n*rand());
    for(let z=0;z<4;z++){
      const side=roll(2),a=2+roll(5),b=12+roll(5);
      let vein=3+roll(13);
      const ore=[],vacant=[];
      for(let row=1;row<=16;row++){
        const y=16*z+row;
        vein=Math.max(2,Math.min(16,vein+roll(3)-1));
        const ledge=row===6||row===11, gaps=[1+roll(5),6+roll(6),12+roll(6),vein];
        for(let x=1;x<18;x++){
          const id=index(x,y),c=cells[id];
          if(c.kind==='relic')continue;
          const flag=row===3&&x===(side?a:b)?1:row===9&&x===(side?b:a)?2:0;
          if(ledge&&!gaps.includes(x)){
            Object.assign(c,{kind:'wall',hp:-1,weight:0,value:0});
          }else if(flag || (x===vein && (z!==2 || row%3===0)) || rand()<.035){
            const kind=['root','chalk','spring','amber'][z];
            Object.assign(c,{kind,hp:[1,3,6,11][z],weight:z===3&&!flag?3:0,value:z===3&&!flag?195:0,flag});
          }else if(c.weight)ore.push(id);
          else vacant.push(id);
        }
      }
      // A minimum reserve protects even players who rescue every full pack.
      // Count the cheapest HALF of the combined inventory, since rescue
      // trips may mix expensive deep minerals with cheap surface pieces.
      let reserve=84;
      if(z===2){
        const earlier=cells.filter(c=>c.zone<2&&c.weight).map(c=>Math.min(c.value,VALUES[z])).sort((a,b)=>a-b);
        const budget=Object.values(PRICES).flat().reduce((a,b)=>a+b);
        while(true){
          const keep=Math.ceil((earlier.length+reserve)/2);
          const guaranteed=earlier.slice(0,keep).reduce((a,b)=>a+b,0)+Math.max(0,keep-earlier.length)*VALUES[z];
          if(guaranteed>budget)break;
          reserve++;
        }
      }
      while(ore.length<reserve){
        const id=vacant.splice(roll(vacant.length),1)[0];
        Object.assign(cells[id],{kind:'ore',hp:(z+1)*2+1,weight:1,value:VALUES[z]});
        ore.push(id);
      }
    }
  }
  function makeMap(seed,expedition=false) {
    const relics=markers(seed,expedition);
    const rand = random(seed), cells = [];
    for (let y=0; y<HEIGHT; y++) for (let x=0; x<WIDTH; x++) {
      const z=zone(y), roll=rand();
      let kind = y===0 ? 'air' : x===0 || x===WIDTH-1 ? 'wall' : roll<.28 ? 'ore' : roll<.34 ? 'gem' : roll<.53 ? 'stone' : 'soil';
      // Regular mineral seams keep every depth band economically useful.
      if (y>0 && x>0 && x<WIDTH-1 && y%4===2 && x%4===2) kind='ore';
      const relic=relics.findIndex(p=>p.x===x && p.y===y);
      if (relic>=0) kind='relic';
      const hp = kind==='air' ? 0 : kind==='wall' ? -1 : (z+1)*2 + (kind==='stone' ? z+2 : kind==='ore'||kind==='gem' ? 1 : kind==='relic' ? 2 : 0);
      cells.push({kind, zone:z, hp, value:kind==='ore'?VALUES[z]:kind==='gem'?VALUES[z]*2+6:0, weight:kind==='ore'?1:kind==='gem'?2:0, relic});
    }
    if(expedition)expeditionTerrain(cells,seed);
    return cells;
  }
  function blankLog(expedition=false) {
    return {expedition,flags:[0,0,0,0],track:[],history:[],spent:0,used:0};
  }
  function newGame(seed=DEFAULT_SEED,expedition=false) {
    seed=Number.isInteger(seed) ? seed>>>0 : DEFAULT_SEED;
    const map=makeMap(seed,expedition);
    return {...blankLog(expedition),version:VERSION, seed, map, hp:map.map(c=>c.hp), x:9,y:0, energy:32, money:0, upgrades:{drill:0,battery:0,bag:0}, bag:[], sold:[], lost:[], relics:[], carried:[], cell:1, completed:0, phase:'playing', maxDepth:0, turns:0, trips:0, rescues:0, dug:0};
  }
  const capacity=s=>8+[0,4,10,18][s.upgrades.bag];
  const battery=s=>[32,52,76,104][s.upgrades.battery];
  const load=s=>s.bag.reduce((v,id)=>v+s.map[id].weight,0);
  const soldValue=s=>s.sold.reduce((v,id)=>v+s.map[id].value,0);
  const bagValue=s=>s.bag.reduce((v,id)=>v+s.map[id].value,0);
  function goals(s) {
    return [
      {key:'goal0',value:s.dug,target:18},
      {key:'goal1',value:s.sold.length,target:10},
      {key:'goal2',value:s.relics.includes(0)?1:0,target:1},
      {key:'goal3',value:s.maxDepth,target:24},
      {key:'goal4',value:Number(s.upgrades.battery>=1)+Number(s.upgrades.bag>=1),target:2},
      {key:'goal5',value:s.relics.includes(1)?1:0,target:1},
      {key:'goal6',value:s.dug,target:130},
      {key:'goal7',value:soldValue(s),target:700},
      {key:'goal8',value:s.relics.includes(2)?1:0,target:1},
      {key:'goal9',value:s.maxDepth,target:60},
      {key:'goal10',value:Number(s.upgrades.drill>=3)+Number(s.upgrades.battery>=2),target:2},
      {key:'goal11',value:s.relics.includes(3)?1:0,target:1}
    ];
  }
  const surveyDone=s=>!s.expedition||s.flags.every(v=>v===3);
  const paired=(s,z)=>s.expedition&&s.relics.includes(z)&&s.relics.includes(z+1);
  const power=(s,id)=>s.upgrades.drill+1+(paired(s,1)&&s.map[id].kind==='stone'?3:0);
  const hits=(s,id)=>Math.ceil(s.hp[id]/power(s,id));
  const loss=s=>s.bag.slice(0,Math.floor(s.bag.length/2)).reduce((v,id)=>v+s.map[id].value,0);
  // A pressure pulse can only fracture exposed rock. It never collects
  // resources, crosses a drill tier or opens the last layer of a tile.
  function pulsePlan(s){
    const faces=[];
    if(s.y>0)DIRS.forEach(([dx,dy],i)=>{
      const x=s.x+dx,y=s.y+dy;
      if(x<0||x>=WIDTH||y>=HEIGHT)return;
      const id=index(x,y),cost=hits(s,id);
      if(cost>1&&s.map[id].zone<=s.upgrades.drill)faces.push({id,i,cost});
    });
    const saved=faces.reduce((sum,f)=>sum+f.cost-1,0)-2;
    return {faces,saved,ok:s.phase==='playing'&&faces.length>=2&&saved>0&&s.energy>2};
  }
  function forecast(s){
    return {steps:path(s).length-1,sale:bagValue(s),loss:loss(s),margin:s.energy-1};
  }
  function checkpoint(s,z,n){
    return s.map.findIndex(c=>c.zone===z&&c.flag===n);
  }
  function visit(s,id){
    const tile=s.map[id];
    if(tile.flag && s.flags[tile.zone]===tile.flag-1)s.flags[tile.zone]++;
    s.track.push(id);
    if(s.track.length>512)s.track.shift();
  }
  function award(s) {
    const all=goals(s);
    while (s.completed<12 && all[s.completed].value>=all[s.completed].target) s.money+=REWARDS[s.completed++];
    if (s.completed===12 && s.y===0 && surveyDone(s)) s.phase='won';
  }
  function openNeighbors(s,id) {
    const x=id%WIDTH,y=Math.floor(id/WIDTH);
    return DIRS.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0&&a<WIDTH&&b>=0&&b<HEIGHT&&s.hp[index(a,b)]===0).map(([a,b])=>index(a,b));
  }
  function path(s,from=index(s.x,s.y),target=null,stayBelow=false) {
    const queue=[from], prev=new Map([[from,null]]);
    for (let i=0;i<queue.length;i++) {
      const id=queue[i];
      if ((target===null && id<WIDTH) || id===target) {
        const found=[]; let at=id;
        while (at!==null) { found.push(at); at=prev.get(at); }
        return found.reverse();
      }
      for(const n of openNeighbors(s,id)) {
        // Entering the camp banks the haul. Never use it as a shortcut between tunnels.
        if(stayBelow && n<WIDTH)continue;
        if(!prev.has(n)) {prev.set(n,id);queue.push(n);}
      }
    }
    return null;
  }
  function bank(s,lostCount=null) {
    const rescued=lostCount!==null;
    const seals=s.flags.filter(v=>v===2).length;
    s.flags=s.flags.map(v=>v===3||v===2&&!rescued?3:0);
    s.history.unshift({track:s.track,spent:s.spent,sale:bagValue(s),rescued,loss:lostCount??0,
      number:s.trips,seals:rescued?0:seals});
    s.history.length=Math.min(6,s.history.length);
    s.track=[];s.spent=0;
    const sale=bagValue(s), count=s.bag.length, relicCount=s.carried.length;
    s.money+=sale; s.sold.push(...s.bag); s.bag=[];
    s.relics.push(...s.carried); s.relics.sort(); s.carried=[];
    s.energy=battery(s);s.cell=1;
    award(s);
    return {sale,count,relicCount};
  }
  const result=(ok,code,values={})=>({ok,code,values});
  function perform(s,action) {
    if (!action || typeof action.type!=='string') return result(false,'invalid');
    if (s.phase==='won') return result(false,'finished');
    if (s.phase==='stranded' && action.type!=='rescue') return result(false,'dark');
    if (action.type==='rescue') {
      if(s.phase!=='stranded') return result(false,'notStranded');
      const loss=Math.floor(s.bag.length/2);
      s.lost.push(...s.bag.splice(0,loss));s.rescues++;s.x=9;s.y=0;s.phase='playing';s.turns++;
      const values=bank(s,loss); return result(true,'rescued',{...values,loss});
    }
    if(action.type==='follow'){
      const id=action.id;
      if(s.y!==0)return result(false,'campOnly');
      if(!isInt(id,WIDTH,s.map.length-1)||s.hp[id]!==0)return result(false,'noPath');
      const route=path(s,index(s.x,s.y),id);
      if(!route)return result(false,'noPath');
      s.trips++;s.turns++;
      for(const at of route)if(at>=WIDTH)visit(s,at);
      s.x=id%WIDTH;s.y=Math.floor(id/WIDTH);
      return result(true,'followed',{depth:s.y});
    }
    if (action.type==='return') {
      if(s.y===0) return result(false,'atCamp');
      if(!path(s)) return result(false,'noPath');
      s.x=9;s.y=0;s.turns++;const values=bank(s);return result(true,'returned',values);
    }
    if(action.type==='pulse'){
      const plan=pulsePlan(s);
      if(!plan.ok)return result(false,'pulseHelp');
      for(const f of plan.faces)s.hp[f.id]=1;
      s.energy-=2;s.used+=2;s.turns+=2;s.spent+=2;
      return result(true,'fractured',{count:plan.faces.length});
    }
    if (action.type==='cell') {
      if(s.y===0) return result(false,'atCamp');
      if(s.cell<1) return result(false,'noCell');
      if(s.energy>=battery(s)) return result(false,'fullEnergy');
      const amount=Math.min(Math.ceil(battery(s)*.6),battery(s)-s.energy);
      s.cell--;s.energy+=amount;s.turns++;return result(true,'charged',{amount});
    }
    if (action.type==='upgrade') {
      if(s.y!==0) return result(false,'campOnly');
      const gear=action.gear;
      if(!Object.hasOwn(PRICES,gear)) return result(false,'invalid');
      const level=s.upgrades[gear]; if(level>=3) return result(false,'maxed');
      if(gear!=='drill' && level>s.upgrades.drill) return result(false,'gearLocked',{level});
      const price=PRICES[gear][level]; if(s.money<price) return result(false,'poor',{price});
      s.money-=price;s.upgrades[gear]++;s.energy=battery(s);s.turns++;award(s);
      return result(true,'upgraded',{gear,level:level+1});
    }
    if(action.type!=='step' && action.type!=='dig') return result(false,'invalid');
    const {dx,dy}=action;
    if(!Number.isInteger(dx)||!Number.isInteger(dy)||Math.abs(dx)+Math.abs(dy)!==1) return result(false,'adjacent');
    const x=s.x+dx,y=s.y+dy;
    if(x<0||x>=WIDTH||y<0||y>=HEIGHT) return result(false,'edge');
    const id=index(x,y), tile=s.map[id];
    if(s.hp[id]===-1) return result(false,'edge');
    if(s.hp[id]===0) {
      if(action.type==='dig') return result(false,'empty');
      if(s.y===0 && y>0)s.trips++;
      const wasBelow=s.y>0;s.x=x;s.y=y;s.maxDepth=Math.max(s.maxDepth,y);s.turns++;
      if(y===0 && wasBelow) return result(true,'returned',bank(s));
      if(y>0)visit(s,id);
      award(s);return result(true,'moved');
    }
    if(tile.zone>s.upgrades.drill) return result(false,'hard',{level:tile.zone});
    if(tile.weight && load(s)+tile.weight>capacity(s))return result(false,'fullBag');
    if(s.energy<1) {s.phase='stranded';return result(false,'dark');}
    s.hp[id]=Math.max(0,s.hp[id]-power(s,id));s.energy--;s.turns++;s.used++;s.spent++;
    let code='chipped',values={left:s.hp[id]};
    if(s.hp[id]===0) {
      if(s.y===0)s.trips++;
      s.x=x;s.y=y;s.maxDepth=Math.max(s.maxDepth,y);s.dug++;visit(s,id);
      if(tile.weight) {s.bag.push(id);code='mined';values={kind:tile.kind,zone:tile.zone,value:tile.value};}
      else if(tile.kind==='relic') {s.carried.push(tile.relic);code='relicFound';values={relic:tile.relic};}
      else {code='dug';values={};}
      if(tile.kind==='spring'||(tile.kind==='gem'&&paired(s,0))){
        const amount=Math.min(tile.kind==='spring'?8:4,battery(s)-s.energy);
        s.energy+=amount;code='charged';values={amount};
      }
      if(tile.kind==='chalk'){
        let count=0;
        for(const [ox,oy] of DIRS){
          const n=index(x+ox,y+oy);
          if(s.hp[n]>1&&s.map[n].zone===1){s.hp[n]=1;count++;}
        }
        code='fractured';values={count};
      }
    }
    award(s);
    // Partial cuts from the surface can consume an entire battery.
    if(s.energy===0 && s.y===0)s.energy=battery(s);
    if(s.energy===0 && s.y>0) {s.phase='stranded';code='dark';}
    return result(true,code,values);
  }
  function checksum(text) {let n=2166136261;for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);return(n>>>0).toString(16);}
  function serialize(s) {const {map,...state}=s;const payload=JSON.stringify(state);return JSON.stringify({version:VERSION,payload,checksum:checksum(payload)});}
  const isInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  function validate(d) {
    if(!d || d.version!==VERSION || !isInt(d.seed,0,4294967295))throw Error('version');
    if(typeof d.expedition!=='boolean')throw Error('mode');
    const map=makeMap(d.seed,d.expedition),relicLocations=markers(d.seed,d.expedition);d.map=map;
    if(!Array.isArray(d.hp)||d.hp.length!==map.length||d.hp.some((n,i)=>map[i].hp===-1?n!==-1:!isInt(n,0,map[i].hp)))throw Error('terrain');
    if(!d.upgrades||!['drill','battery','bag'].every(k=>isInt(d.upgrades[k],0,3)))throw Error('gear');
    for(const [k,max] of Object.entries({x:WIDTH-1,y:HEIGHT-1,energy:battery(d),money:1e7,cell:1,completed:12,maxDepth:HEIGHT-1,turns:1e7,trips:1e7,rescues:1e7,dug:WIDTH*HEIGHT}))if(!isInt(d[k],0,max))throw Error(k);
    if(!['playing','stranded','won'].includes(d.phase)||d.hp[index(d.x,d.y)]!==0||!path(d)||d.y>d.maxDepth)throw Error('position');
    if(d.phase==='stranded' && (d.energy!==0||d.y===0) || d.phase==='playing'&&d.energy===0)throw Error('phase');
    const lists=['bag','sold','lost','relics','carried'];
    if(!lists.every(k=>Array.isArray(d[k])))throw Error('inventory');
    const minerals=[...d.bag,...d.sold,...d.lost], relics=[...d.relics,...d.carried];
    if(new Set(minerals).size!==minerals.length||new Set(relics).size!==relics.length)throw Error('duplicate');
    if(minerals.some(id=>!isInt(id,0,map.length-1)||!map[id].weight||d.hp[id]!==0)||relics.some(id=>!isInt(id,0,3)||d.hp[index(relicLocations[id].x,relicLocations[id].y)]!==0)||load(d)>capacity(d))throw Error('cargo');
    const cleared=map.map((c,i)=>c.hp>0&&d.hp[i]===0?i:-1).filter(i=>i>=0);
    if(d.dug!==cleared.length || cleared.filter(i=>map[i].weight).length!==minerals.length || cleared.filter(i=>map[i].kind==='relic').length!==relics.length)throw Error('ledger');
    // Every excavated tile must remain reachable from the surface.
    const visited=new Set([9]),queue=[9];
    for(let i=0;i<queue.length;i++)for(const id of openNeighbors(d,queue[i]))if(!visited.has(id)){visited.add(id);queue.push(id);}
    if(cleared.some(id=>!visited.has(id)))throw Error('connection');
    if(d.maxDepth!==Math.max(0,...cleared.map(id=>Math.floor(id/WIDTH)))||
      d.rescues>d.trips||d.trips>d.turns||d.dug>d.turns||
      d.y===0&&(d.carried.length||d.bag.length||!d.cell)||
      d.upgrades.battery>d.upgrades.drill+1||d.upgrades.bag>d.upgrades.drill+1)throw Error('stats');
    if(map.some((c,id)=>d.hp[id]!==c.hp&&(c.zone>d.upgrades.drill||
      d.hp[id]>0&&!openNeighbors(d,id).length)))throw Error('damage');
    if(!Array.isArray(d.flags)||d.flags.length!==4||d.flags.some((v,z)=>
      !isInt(v,0,3)||v&&(!d.expedition||d.hp[checkpoint(d,z,1)]!==0||
      v>=2&&d.hp[checkpoint(d,z,2)]!==0||v<3&&!d.y)))throw Error('survey');
    const validTrack=a=>Array.isArray(a)&&a.length<=512&&a.every((id,i)=>
      isInt(id,WIDTH,map.length-1)&&visited.has(id)&&(!i||openNeighbors(d,id).includes(a[i-1])));
    if(d.previous!==undefined&&(!d.previous||!['trips','used','rescues'].every(k=>isInt(d.previous[k],0,1e7))))throw Error('comparison');
    if(!isInt(d.used,0,d.turns)||!isInt(d.spent,0,d.used)||!validTrack(d.track)||
      (d.y?d.track.at(-1)!==index(d.x,d.y):d.track.length!==0)||
      !Array.isArray(d.history)||d.history.length>6||d.history.some((r,i)=>
        !validTrack(r.track)||!r.track.length||!isInt(r.spent,0,d.used)||!isInt(r.sale,0,1e6)||
        !isInt(r.loss,0,13)||typeof r.rescued!=='boolean'||!isInt(r.seals,0,4)||
        r.number!==d.trips-(d.y?1:0)-i))throw Error('track');
    let stages=0;const g=goals(d);while(stages<12&&g[stages].value>=g[stages].target)stages++;
    if(stages!==d.completed || (d.phase==='won')!==(stages===12&&d.y===0&&surveyDone(d)))throw Error('goals');
    const spent=Object.keys(PRICES).reduce((sum,k)=>sum+PRICES[k].slice(0,d.upgrades[k]).reduce((a,b)=>a+b,0),0);
    if(d.money!==soldValue(d)+REWARDS.slice(0,d.completed).reduce((a,b)=>a+b,0)-spent)throw Error('economy');
    return d;
  }
  function deserialize(raw) {
    try {if(typeof raw!=='string'||raw.length>200000)throw Error('size');const e=JSON.parse(raw);if(![1,VERSION].includes(e.version)||typeof e.payload!=='string'||checksum(e.payload)!==e.checksum)throw Error('checksum');
      const d=JSON.parse(e.payload);
      if(d.version!==e.version)throw Error('format');
      if(e.version===1){
        Object.assign(d,blankLog(),{version:VERSION,legacy:true});
        if(d.y)d.track=path(d).reverse().slice(1).slice(-512);
        if(d.y===0&&d.energy===0){
          d.energy=battery(d);
          if(d.phase==="stranded")d.phase="playing";
        }
      }
      return {state:validate(d),ok:true};}
    catch {return {state:newGame(),ok:false};}
  }
  return Object.freeze({WIDTH,HEIGHT,DEFAULT_SEED,VERSION,RELICS,PRICES,REWARDS,VALUES,DIRS,index,zone,makeMap,newGame,capacity,battery,load,soldValue,bagValue,goals,path,markers,hits,pulsePlan,forecast,paired,checkpoint,surveyDone,perform,serialize,deserialize});
});
