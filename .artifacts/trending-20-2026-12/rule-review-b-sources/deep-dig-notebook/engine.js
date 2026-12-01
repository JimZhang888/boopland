(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DeepDig = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const WIDTH = 19, HEIGHT = 65, DEFAULT_SEED = 1642026, VERSION = 1;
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
  function makeMap(seed) {
    const rand = random(seed), cells = [];
    for (let y=0; y<HEIGHT; y++) for (let x=0; x<WIDTH; x++) {
      const z=zone(y), roll=rand();
      let kind = y===0 ? 'air' : x===0 || x===WIDTH-1 ? 'wall' : roll<.28 ? 'ore' : roll<.34 ? 'gem' : roll<.53 ? 'stone' : 'soil';
      // Regular mineral seams keep every depth band economically useful.
      if (y>0 && x>0 && x<WIDTH-1 && y%4===2 && x%4===2) kind='ore';
      const relic=RELICS.findIndex(p=>p.x===x && p.y===y);
      if (relic>=0) kind='relic';
      const hp = kind==='air' ? 0 : kind==='wall' ? -1 : (z+1)*2 + (kind==='stone' ? z+2 : kind==='ore'||kind==='gem' ? 1 : kind==='relic' ? 2 : 0);
      cells.push({kind, zone:z, hp, value:kind==='ore'?VALUES[z]:kind==='gem'?VALUES[z]*2+6:0, weight:kind==='ore'?1:kind==='gem'?2:0, relic});
    }
    return cells;
  }
  function newGame(seed=DEFAULT_SEED) {
    seed=Number.isInteger(seed) ? seed>>>0 : DEFAULT_SEED;
    const map=makeMap(seed);
    return {version:VERSION, seed, map, hp:map.map(c=>c.hp), x:9,y:0, energy:32, money:0, upgrades:{drill:0,battery:0,bag:0}, bag:[], sold:[], lost:[], relics:[], carried:[], cell:1, completed:0, phase:'playing', maxDepth:0, turns:0, trips:0, rescues:0, dug:0};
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
  function award(s) {
    const all=goals(s);
    while (s.completed<12 && all[s.completed].value>=all[s.completed].target) s.money+=REWARDS[s.completed++];
    if (s.completed===12 && s.y===0) s.phase='won';
  }
  function openNeighbors(s,id) {
    const x=id%WIDTH,y=Math.floor(id/WIDTH);
    return DIRS.map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0&&a<WIDTH&&b>=0&&b<HEIGHT&&s.hp[index(a,b)]===0).map(([a,b])=>index(a,b));
  }
  function path(s,from=index(s.x,s.y),target=null) {
    const queue=[from], prev=new Map([[from,null]]);
    for (let i=0;i<queue.length;i++) {
      const id=queue[i];
      if ((target===null && id<WIDTH) || id===target) {
        const found=[]; let at=id;
        while (at!==null) { found.push(at); at=prev.get(at); }
        return found.reverse();
      }
      for(const n of openNeighbors(s,id)) if(!prev.has(n)) {prev.set(n,id);queue.push(n);}
    }
    return null;
  }
  function bank(s) {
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
      const values=bank(s); return result(true,'rescued',{...values,loss});
    }
    if (action.type==='return') {
      if(s.y===0) return result(false,'atCamp');
      if(!path(s)) return result(false,'noPath');
      s.x=9;s.y=0;s.turns++;const values=bank(s);return result(true,'returned',values);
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
      award(s);return result(true,'moved');
    }
    if(tile.zone>s.upgrades.drill) return result(false,'hard',{level:tile.zone});
    if(tile.weight && load(s)+tile.weight>capacity(s))return result(false,'fullBag');
    if(s.energy<1) {s.phase='stranded';return result(false,'dark');}
    s.hp[id]=Math.max(0,s.hp[id]-(s.upgrades.drill+1));s.energy--;s.turns++;
    let code='chipped',values={left:s.hp[id]};
    if(s.hp[id]===0) {
      if(s.y===0)s.trips++;
      s.x=x;s.y=y;s.maxDepth=Math.max(s.maxDepth,y);s.dug++;
      if(tile.weight) {s.bag.push(id);code='mined';values={kind:tile.kind,zone:tile.zone,value:tile.value};}
      else if(tile.kind==='relic') {s.carried.push(tile.relic);code='relicFound';values={relic:tile.relic};}
      else {code='dug';values={};}
    }
    award(s);
    if(s.energy===0 && s.y>0) {s.phase='stranded';code='dark';}
    return result(true,code,values);
  }
  function checksum(text) {let n=2166136261;for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);return(n>>>0).toString(16);}
  function serialize(s) {const {map,...state}=s;const payload=JSON.stringify(state);return JSON.stringify({version:VERSION,payload,checksum:checksum(payload)});}
  const isInt=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  function validate(d) {
    if(!d || d.version!==VERSION || !isInt(d.seed,0,4294967295))throw Error('version');
    const map=makeMap(d.seed);d.map=map;
    if(!Array.isArray(d.hp)||d.hp.length!==map.length||d.hp.some((n,i)=>map[i].hp===-1?n!==-1:!isInt(n,0,map[i].hp)))throw Error('terrain');
    if(!d.upgrades||!['drill','battery','bag'].every(k=>isInt(d.upgrades[k],0,3)))throw Error('gear');
    for(const [k,max] of Object.entries({x:WIDTH-1,y:HEIGHT-1,energy:battery(d),money:1e7,cell:1,completed:12,maxDepth:HEIGHT-1,turns:1e7,trips:1e7,rescues:1e7,dug:WIDTH*HEIGHT}))if(!isInt(d[k],0,max))throw Error(k);
    if(!['playing','stranded','won'].includes(d.phase)||d.hp[index(d.x,d.y)]!==0||!path(d)||d.y>d.maxDepth)throw Error('position');
    if(d.phase==='stranded' && (d.energy!==0||d.y===0) || d.phase==='playing'&&d.energy===0&&d.y>0)throw Error('phase');
    const lists=['bag','sold','lost','relics','carried'];
    if(!lists.every(k=>Array.isArray(d[k])))throw Error('inventory');
    const minerals=[...d.bag,...d.sold,...d.lost], relics=[...d.relics,...d.carried];
    if(new Set(minerals).size!==minerals.length||new Set(relics).size!==relics.length)throw Error('duplicate');
    if(minerals.some(id=>!isInt(id,0,map.length-1)||!map[id].weight||d.hp[id]!==0)||relics.some(id=>!isInt(id,0,3)||d.hp[index(RELICS[id].x,RELICS[id].y)]!==0)||load(d)>capacity(d))throw Error('cargo');
    const cleared=map.map((c,i)=>c.hp>0&&d.hp[i]===0?i:-1).filter(i=>i>=0);
    if(d.dug!==cleared.length || cleared.filter(i=>map[i].weight).length!==minerals.length || cleared.filter(i=>map[i].kind==='relic').length!==relics.length)throw Error('ledger');
    // Every excavated tile must remain reachable from the surface.
    const visited=new Set([9]),queue=[9];
    for(let i=0;i<queue.length;i++)for(const id of openNeighbors(d,queue[i]))if(!visited.has(id)){visited.add(id);queue.push(id);}
    if(cleared.some(id=>!visited.has(id)))throw Error('connection');
    let stages=0;const g=goals(d);while(stages<12&&g[stages].value>=g[stages].target)stages++;
    if(stages!==d.completed || (d.phase==='won')!==(stages===12&&d.y===0))throw Error('goals');
    const spent=Object.keys(PRICES).reduce((sum,k)=>sum+PRICES[k].slice(0,d.upgrades[k]).reduce((a,b)=>a+b,0),0);
    if(d.money!==soldValue(d)+REWARDS.slice(0,d.completed).reduce((a,b)=>a+b,0)-spent)throw Error('economy');
    return d;
  }
  function deserialize(raw) {
    try {if(typeof raw!=='string'||raw.length>200000)throw Error('size');const e=JSON.parse(raw);if(e.version!==VERSION||typeof e.payload!=='string'||checksum(e.payload)!==e.checksum)throw Error('checksum');return {state:validate(JSON.parse(e.payload)),ok:true};}
    catch {return {state:newGame(),ok:false};}
  }
  return Object.freeze({WIDTH,HEIGHT,DEFAULT_SEED,VERSION,RELICS,PRICES,REWARDS,VALUES,DIRS,index,zone,makeMap,newGame,capacity,battery,load,soldValue,bagValue,goals,path,perform,serialize,deserialize});
});
