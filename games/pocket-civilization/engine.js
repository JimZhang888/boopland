/* Pocket Civilization: deterministic, DOM-free rules shared by the browser and Node. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PocketCiv = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const W = 13, H = 9, LIMIT = 80, VERSION = 1;
  const TECH = Object.freeze({
    agriculture: { cost: 26, requires: [] }, masonry: { cost: 32, requires: [] },
    writing: { cost: 42, requires: [] }, bronze: { cost: 64, requires: ['masonry'] },
    currency: { cost: 76, requires: ['writing'] },
    engineering: { cost: 112, requires: ['masonry', 'writing'] },
    philosophy: { cost: 126, requires: ['agriculture', 'writing'] },
    astronomy: { cost: 220, requires: ['engineering', 'philosophy'] }
  });
  const UNITS = Object.freeze({
    scout: { hp: 8, attack: 2, move: 3, range: 1, cost: 24, tech: null },
    worker: { hp: 8, attack: 0, move: 2, range: 0, cost: 30, tech: null },
    settler: { hp: 8, attack: 0, move: 2, range: 0, cost: 66, tech: null },
    warrior: { hp: 12, attack: 4, move: 2, range: 1, cost: 36, tech: null },
    archer: { hp: 9, attack: 4, move: 2, range: 2, cost: 48, tech: 'writing' },
    guard: { hp: 16, attack: 6, move: 2, range: 1, cost: 72, tech: 'bronze' }
  });
  const BUILDINGS = Object.freeze({
    granary: { cost: 44, tech: 'agriculture' }, library: { cost: 58, tech: 'writing' },
    workshop: { cost: 72, tech: 'masonry' }, walls: { cost: 46, tech: 'masonry' },
    university: { cost: 110, tech: 'philosophy' }, beacon: { cost: 210, tech: 'astronomy' }
  });
  const IMPROVEMENTS = Object.freeze({
    farm: { gold: 12, tech: 'agriculture', terrain: ['plain'] },
    mine: { gold: 16, tech: 'masonry', terrain: ['hill', 'forest'] },
    academy: { gold: 22, tech: 'writing', terrain: ['plain', 'forest', 'hill'] },
    market: { gold: 18, tech: 'currency', terrain: ['plain', 'forest', 'hill'] }
  });
  const FOCUS = ['balanced', 'food', 'production', 'science'];
  const POLICIES = Object.freeze({
    balanced: Object.freeze({ food: 0, production: 0, science: 0, gold: 0 }),
    growth: Object.freeze({ food: 2, production: -1, science: 0, gold: 0 }),
    industry: Object.freeze({ food: -2, production: 2, science: 0, gold: 0 }),
    scholarship: Object.freeze({ food: 0, production: 0, science: 2, gold: -2 })
  });
  const SCENARIOS = ['estuary', 'upland', 'orchard'];
  const DIFFICULTIES = ['calm', 'standard', 'bold'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const idx = (x, y) => y * W + x;
  const xy = n => ({ x: n % W, y: Math.floor(n / W) });
  const distance = (a, b) => Math.abs(a % W - b % W) + Math.abs(Math.floor(a / W) - Math.floor(b / W));
  function neighbors(n) {
    const { x, y } = xy(n), result = [];
    if (x > 0) result.push(n - 1); if (x < W - 1) result.push(n + 1);
    if (y > 0) result.push(n - W); if (y < H - 1) result.push(n + W);
    return result;
  }
  function random(seed) {
    let v = seed >>> 0;
    return () => { v += 0x6D2B79F5; let t = Math.imul(v ^ v >>> 15, v | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const ownCities = (s, p) => s.cities.filter(c => c.owner === p);
  const ownUnits = (s, p) => s.units.filter(u => u.owner === p);
  const cityAt = (s, n) => s.cities.find(c => c.tile === n);
  const unitAt = (s, n) => s.units.find(u => u.tile === n);
  const hasTech = (s, p, id) => !id || s.players[p].tech.includes(id);
  const land = (s, n) => Number.isInteger(n) && n >= 0 && n < W * H && s.tiles[n].terrain !== 'water';
  function ownerAt(s, n) {
    if (!land(s, n)) return null;
    const here = cityAt(s, n); if (here) return here.owner;
    let best = 3, owner = null;
    for (const c of s.cities) {
      const d = distance(c.tile, n);
      if (d < best) { best = d; owner = c.owner; }
      else if (d === best && owner !== c.owner) owner = null;
    }
    return owner;
  }
  function cityTerritory(s, city) {
    return s.tiles.flatMap((tile, n) => {
      if (!land(s, n) || cityAt(s, n) || ownerAt(s, n) !== city.owner || distance(city.tile, n) > 2) return [];
      const closest = ownCities(s, city.owner).filter(c => distance(c.tile, n) <= 2)
        .sort((a, b) => distance(a.tile, n) - distance(b.tile, n) || a.id - b.id)[0];
      return closest?.id === city.id ? [n] : [];
    });
  }
  function visible(s, p) {
    const seen = Array(W * H).fill(false);
    for (const c of ownCities(s, p)) for (let n = 0; n < seen.length; n++) if (distance(c.tile, n) <= 3) seen[n] = true;
    for (const u of ownUnits(s, p)) for (let n = 0; n < seen.length; n++) if (distance(u.tile, n) <= 2) seen[n] = true;
    return seen;
  }
  function reveal(s) {
    for (let p = 0; p < 2; p++) { const seen = visible(s, p); s.explored[p] = s.explored[p].map((v, n) => v || seen[n]); }
  }
  function event(s, key, values = {}) { s.log.push({ turn: s.turn, key, ...values }); if (s.log.length > 80) s.log.shift(); }
  function addUnit(s, p, kind, tile) {
    const unit = { id: s.nextId++, owner: p, kind, tile, hp: UNITS[kind].hp, moves: UNITS[kind].move, fortified: false };
    s.units.push(unit); return unit;
  }
  function addCity(s, p, tile) {
    const c = { id: s.nextId++, owner: p, tile, pop: 1, food: 0, hp: 20, focus: 'balanced', buildings: [], progress: {}, project: null, completedTurn: 0, name: s.cityNames[p]++ };
    s.cities.push(c); return c;
  }
  function create(options = {}) {
    const seed = Number.isInteger(options.seed) ? options.seed >>> 0 : 20261201;
    const scenario = SCENARIOS.includes(options.scenario) ? options.scenario : 'estuary';
    const difficulty = DIFFICULTIES.includes(options.difficulty) ? options.difficulty : 'standard';
    const rng = random(seed), tiles = Array.from({ length: W * H }, () => ({ terrain: 'water', improvement: null, ruin: false }));
    // Reflection gives exactly equal terrain and ruin opportunities to the two starts.
    for (let y = 1; y < H - 1; y++) for (let x = 1; x <= 6; x++) {
      const r = rng();
      let terrain = r < (scenario === 'estuary' ? .15 : .04) ? 'water' : r < .36 ? 'forest' : r < (scenario === 'upland' ? .77 : scenario === 'orchard' ? .44 : .57) ? 'hill' : 'plain';
      if (y === 4 || x === 2 || x === 6) terrain = 'plain';
      tiles[idx(x, y)].terrain = tiles[idx(W - 1 - x, y)].terrain = terrain;
    }
    // Bridge any small disconnected pockets, symmetrically, without rejection loops.
    function flood() {
      const visited = new Set([idx(2, 4)]), q = [...visited];
      for (let k = 0; k < q.length; k++) for (const n of neighbors(q[k])) if (tiles[n].terrain !== 'water' && !visited.has(n)) { visited.add(n); q.push(n); }
      return visited;
    }
    for (let n = 0; n < tiles.length; n++) if (tiles[n].terrain !== 'water' && !flood().has(n)) {
      const { x, y } = xy(n);
      for (let a = Math.min(2, x); a <= Math.max(2, x); a++) tiles[idx(a, y)].terrain = tiles[idx(W - 1 - a, y)].terrain = 'plain';
    }
    const fixed = [[2,4,'plain'],[1,4,'plain'],[3,4,'plain'],[2,3,'forest'],[2,5,'hill'],[1,3,'plain'],[3,3,'plain'],[1,5,'plain'],[3,5,'plain'],[2,2,'plain'],[2,6,'plain']];
    for (const [x, y, terrain] of fixed) tiles[idx(x, y)].terrain = tiles[idx(W - 1 - x, y)].terrain = terrain;
    for (const [x, y] of [[5,2],[7,2],[4,6],[8,6]]) { tiles[idx(x,y)].terrain = 'plain'; tiles[idx(x,y)].ruin = true; }
    tiles[idx(3,6)].terrain = tiles[idx(9,6)].terrain = 'plain';
    const s = { version: VERSION, seed, scenario, difficulty, turn: 1, tiles, nextId: 1, cityNames: [1,1],
      players: [0,1].map(() => ({ gold: 32, science: 0, tech: [], research: null, union: 0, policy: 'balanced', policyTurn: 0 })),
      cities: [], units: [], explored: [Array(W * H).fill(false), Array(W * H).fill(false)], log: [], result: null };
    for (const p of [0,1]) {
      const x = p ? 10 : 2;
      addCity(s,p,idx(x,4)); addUnit(s,p,'scout',idx(p ? 9 : 3,4));
      addUnit(s,p,'worker',idx(x,3)); addUnit(s,p,'warrior',idx(x,5));
    }
    reveal(s); event(s,'begin'); return s;
  }
  function tileYield(s, n) {
    const tile = s.tiles[n];
    const y = tile.terrain === 'plain' ? { food: 3, production: 1, science: 0, gold: 0 } : tile.terrain === 'water' ? { food: 0, production: 0, science: 0, gold: 0 } : { food: 1, production: 3, science: 0, gold: 0 };
    if (tile.improvement === 'farm') y.food += 2;
    if (tile.improvement === 'mine') y.production += 2;
    if (tile.improvement === 'academy') y.science += 3;
    if (tile.improvement === 'market') y.gold += 3;
    return y;
  }
  function cityYield(s, c) {
    const y = { food: 3 + (c.buildings.includes('granary') ? 2 : 0), production: 2 + (c.buildings.includes('workshop') ? 4 : 0), science: 1 + c.pop + (c.buildings.includes('library') ? 4 : 0) + (c.buildings.includes('university') ? 7 : 0), gold: 3, worked: [] };
    const pool = cityTerritory(s, c);
    for (let i = 0; i < c.pop && pool.length; i++) {
      const rate = n => {
        const t = tileYield(s,n);
        if (c.focus === 'food') return t.food * 5 + t.production + t.science;
        if (c.focus === 'production') return t.production * 5 + t.food + t.science;
        if (c.focus === 'science') return t.science * 6 + t.food * 2 + t.production;
        return y.food < c.pop * 2 + 3 ? t.food * 5 + t.production + t.science : t.production * 3 + t.science * 2 + t.gold + t.food;
      };
      pool.sort((a,b) => rate(b) - rate(a) || distance(c.tile,a) - distance(c.tile,b) || a - b);
      const n = pool.shift(), add = tileYield(s,n); y.worked.push(n);
      for (const key of ['food','production','science','gold']) y[key] += add[key];
    }
    const policy = POLICIES[s.players[c.owner].policy || 'balanced'];
    for (const key of ['food','production','science','gold']) y[key] += policy[key];
    y.surplus = y.food - c.pop * 2; return y;
  }
  const growthCost = c => 14 + c.pop * 6;
  const cityMaxHp = c => 18 + c.pop * 2 + (c.buildings.includes('walls') ? 12 : 0);
  function empire(s,p) {
    const cities = ownCities(s,p), units = ownUnits(s,p);
    const y = cities.reduce((a,c) => { const b = cityYield(s,c); for (const k of ['food','production','science','gold']) a[k] += b[k]; a.pop += c.pop; return a; }, { food: 0, production: 0, science: 0, gold: 0, pop: 0 });
    y.upkeep = units.filter(u => ['warrior','archer','guard'].includes(u.kind)).length;
    y.gold -= y.upkeep; y.cities = cities.length; y.units = units.length; return y;
  }
  function projectDef(id) { return Object.hasOwn(UNITS,id) ? UNITS[id] : Object.hasOwn(BUILDINGS,id) ? BUILDINGS[id] : null; }
  // Forecast includes recurring projects; economy itself still adds these once.
  function forecast(s,p) {
    const y = empire(s,p);
    for (const c of ownCities(s,p)) {
      const production = cityYield(s,c).production;
      if (c.project === 'wealth') y.gold += production;
      if (c.project === 'study') y.science += Math.floor(production / 2);
    }
    return y;
  }
  function canProject(s,c,id) {
    if (id === 'wealth') return true;
    if (id === 'study') return hasTech(s,c.owner,'writing');
    const d = projectDef(id); if (!d || !hasTech(s,c.owner,d.tech)) return false;
    if (BUILDINGS[id]) return !c.buildings.includes(id);
    if (ownUnits(s,c.owner).length >= 18) return false;
    return id !== 'settler' || c.pop >= 2 && s.cities.length < 12 && ownCities(s,c.owner).length + ownUnits(s,c.owner).filter(u=>u.kind==='settler').length < 6;
  }
  function canResearch(s,p,id) { return Object.hasOwn(TECH,id) && !hasTech(s,p,id) && TECH[id].requires.every(t=>hasTech(s,p,t)); }
  function finishResearch(s,p) {
    const f = s.players[p], id = f.research;
    if (id && canResearch(s,p,id) && f.science >= TECH[id].cost) {
      f.science -= TECH[id].cost; f.tech.push(id); f.research = null; event(s,'discovered',{ owner:p, item:id });
    }
  }
  function canFound(s,p,n) { return land(s,n) && s.cities.length < 12 && ownCities(s,p).length < 6 && s.cities.every(c=>distance(c.tile,n)>=3) && (ownerAt(s,n) === null || ownerAt(s,n) === p); }
  function improvementBlockers(s,u,id) {
    if (!u || u.kind !== 'worker' || !Object.hasOwn(IMPROVEMENTS,id) || !s.tiles[u.tile]) return ['worker'];
    const d=IMPROVEMENTS[id],tile=s.tiles[u.tile],reasons=[];
    if(u.moves<=0)reasons.push('moves');
    if(cityAt(s,u.tile))reasons.push('city');
    if(ownerAt(s,u.tile)!==u.owner)reasons.push('territory');
    if(tile.improvement)reasons.push('improved');
    if(!d.terrain.includes(tile.terrain))reasons.push('terrain');
    if(!hasTech(s,u.owner,d.tech))reasons.push('technology');
    if(s.players[u.owner].gold<d.gold)reasons.push('gold');
    return reasons;
  }
  function improvementOptions(s,u) {
    // Preserve the public contract: callers separately check affordability.
    return Object.keys(IMPROVEMENTS).filter(id=>improvementBlockers(s,u,id).every(reason=>reason==='gold'));
  }
  function moveCost(s,u,n) { return u.kind === 'scout' || s.tiles[n].terrain === 'plain' ? 1 : 2; }
  // Friendly units can pass in a narrow approach only if both can
  // afford the terrain on the other side. This is a simultaneous move.
  function relief(s,u){
    if(!u||s.result||!u.moves)return [];
    return ownUnits(s,u.owner).filter(v=>distance(u.tile,v.tile)===1)
      .map(v=>({tile:v.tile,ally:v,cost:moveCost(s,u,v.tile),back:moveCost(s,v,u.tile)}))
      .filter(a=>a.cost<=u.moves&&a.back<=a.ally.moves);
  }
  function paths(s,u,limit = u.moves, allowGoal = -1) {
    const cost = Array(W*H).fill(Infinity), previous = Array(W*H).fill(-1), pending = [u.tile]; cost[u.tile] = 0;
    while (pending.length) {
      pending.sort((a,b)=>cost[a]-cost[b]); const n = pending.shift();
      for (const b of neighbors(n)) {
        if (!land(s,b) || !s.explored[u.owner][b]) continue;
        const unit = unitAt(s,b), city = cityAt(s,b);
        if (b !== allowGoal && ((unit && unit.id !== u.id) || (city && city.owner !== u.owner))) continue;
        const next = cost[n] + moveCost(s,u,b);
        if (next <= limit && next < cost[b]) { cost[b] = next; previous[b] = n; if (!pending.includes(b)) pending.push(b); }
      }
    }
    return { cost, previous };
  }
  // Use exactly the path that a move will follow for board previews and trails.
  function routeTo(s,u,to) {
    const {cost,previous}=paths(s,u);
    if(!Number.isFinite(cost[to]) || cost[to]<=0 || cost[to]>u.moves) return [];
    const route=[];
    for(let n=to;n!==u.tile;n=previous[n])route.unshift(n);
    return route;
  }
  function reachable(s,u) { const {cost} = paths(s,u); return cost.flatMap((v,n)=>v>0&&v<=u.moves?[{tile:n,cost:v}]:[]); }
  // Compare total output after automatic citizen reassignment. Never
  // mutate a tile, reveal fog, spend gold or consume moves in a preview.
  function worksites(s,u,id) {
    if(!u||u.kind!=='worker'||!Object.hasOwn(IMPROVEMENTS,id)) return [];
    const before=forecast(s,u.owner), sites=[];
    for(const {tile,cost} of [{tile:u.tile,cost:0},...reachable(s,u)]){
      const reasons=improvementBlockers(s,{...u,tile,moves:u.moves-cost},id);
      if(reasons.some(r=>!['technology','gold','moves'].includes(r)))continue;
      const next={...s,tiles:s.tiles.slice()};
      next.tiles[tile]={...s.tiles[tile],improvement:id};
      const after=forecast(next,u.owner);
      const change=Object.fromEntries(['food','production','science','gold'].map(k=>[k,after[k]-before[k]]));
      const worked=ownCities(next,u.owner).some(c=>cityYield(next,c).worked.includes(tile));
      sites.push({tile,cost,change,worked,reasons});
    }
    return sites.sort((a,b)=>Number(b.worked)-Number(a.worked)||a.cost-b.cost);
  }
  function attackTargets(s,u) {
    if (!u || u.moves<=0 || !UNITS[u.kind].attack) return [];
    const see = visible(s,u.owner);
    return s.tiles.flatMap((_,n)=> {
      if (!see[n] || distance(u.tile,n)>UNITS[u.kind].range || n===u.tile) return [];
      const enemy = unitAt(s,n), city = cityAt(s,n);
      if (enemy && enemy.owner!==u.owner) return [{tile:n,type:'unit',id:enemy.id}];
      if (city && city.owner!==u.owner) return [{tile:n,type:'city',id:city.id}];
      return [];
    });
  }
  function strength(s,u) { return UNITS[u.kind].attack + (UNITS[u.kind].attack && hasTech(s,u.owner,'bronze') ? 1 : 0); }
  function combatPreview(s,u,n) {
    if (!attackTargets(s,u).some(a=>a.tile===n)) return null;
    const d = unitAt(s,n), c = cityAt(s,n);
    if (d && d.owner!==u.owner) {
      const defense = (['hill','forest'].includes(s.tiles[n].terrain)?1:0) + (d.fortified?1:0);
      return { damage: Math.max(1,strength(s,u)-defense), retaliation: distance(u.tile,n)===1 && UNITS[d.kind].attack ? Math.max(1,Math.floor(strength(s,d)/2)) : 0, hp:d.hp, capture:false };
    }
    return { damage: Math.max(1,strength(s,u)+1-(c.buildings.includes('walls')?1:0)), retaliation: distance(u.tile,n)===1 ? 3+(c.buildings.includes('walls')?1:0) : 0, hp:c.hp, capture:UNITS[u.kind].range===1 };
  }
  function removeUnit(s,u) { s.units = s.units.filter(v=>v.id!==u.id); }
  function exploreRuin(s,u) {
    if (s.tiles[u.tile].ruin) {
      s.tiles[u.tile].ruin=false; s.players[u.owner].gold += 18; s.players[u.owner].science += 12;
      event(s,'ruin',{owner:u.owner}); finishResearch(s,u.owner);
    }
  }
  function spawnTile(s,c) {
    return [c.tile,...cityTerritory(s,c).sort((a,b)=>distance(a,c.tile)-distance(b,c.tile)||a-b)].find(n=>!unitAt(s,n));
  }
  function completeProject(s,c) {
    const id=c.project, d=projectDef(id);
    if (!d || (c.progress[id]||0)<d.cost || c.completedTurn===s.turn || !canProject(s,c,id)) return false;
    if (UNITS[id]) {
      const tile=spawnTile(s,c); if (tile===undefined) return false;
      const u=addUnit(s,c.owner,id,tile); u.moves=0;
      if (id==='settler') { c.pop--; c.food=Math.min(c.food,growthCost(c)-1); c.hp=Math.min(c.hp,cityMaxHp(c)); }
    } else { c.buildings.push(id); if(id==='walls') c.hp+=12; }
    c.progress[id]=0; c.completedTurn=s.turn; c.project=null;
    event(s,'built',{owner:c.owner,item:id,city:c.name}); return true;
  }
  function checkVictory(s,round=false) {
    if (s.result) return;
    for (let p=0;p<2;p++) if (!ownCities(s,p).length) { s.result={winner:1-p,reason:'conquest',turn:s.turn}; return; }
    for (let p=0;p<2;p++) if (ownCities(s,p).some(c=>c.buildings.includes('beacon'))) { s.result={winner:p,reason:'science',turn:s.turn}; return; }
    if (round) {
      for (let p=0;p<2;p++) {
        const e=empire(s,p); s.players[p].union=e.cities>=5&&e.pop>=16?s.players[p].union+1:0;
      }
      const winners=[0,1].filter(p=>s.players[p].union>=3);
      if(winners.length) { s.result={winner:winners.length===2?-1:winners[0],reason:'expansion',turn:s.turn}; return; }
      if (s.turn>=LIMIT) s.result={winner:-1,reason:'deadline',turn:s.turn};
    }
  }
  function perform(s,p,a) {
    if (s.result) return 'finished';
    if (!a || !Number.isInteger(p) || p<0 || p>1) return 'invalid';
    const f=s.players[p], u=s.units.find(v=>v.id===a.unit&&v.owner===p), c=s.cities.find(v=>v.id===a.city&&v.owner===p);
    switch(a.type) {
      case 'policy':
        if(!Object.hasOwn(POLICIES,a.policy)||a.policy===(f.policy||'balanced')||f.policyTurn===s.turn) return 'policy';
        f.policy=a.policy; f.policyTurn=s.turn; break;
      case 'research':
        if(!canResearch(s,p,a.tech)) return 'technology'; f.research=a.tech; finishResearch(s,p); break;
      case 'queue':
        if(!c||!canProject(s,c,a.project)) return 'project'; c.project=a.project; break;
      case 'focus':
        if(!c||!FOCUS.includes(a.focus)) return 'invalid'; c.focus=a.focus; break;
      case 'rush': {
        if(!c||!c.project||!projectDef(c.project)||!canProject(s,c,c.project)||c.completedTurn===s.turn) return 'project';
        const price=Math.max(0,projectDef(c.project).cost-(c.progress[c.project]||0))*3;
        if(price<=0 || f.gold<price) return 'gold';
        if(UNITS[c.project]&&spawnTile(s,c)===undefined) return 'occupied';
        f.gold-=price; c.progress[c.project]=projectDef(c.project).cost; completeProject(s,c); break;
      }
      case 'move': {
        if(!u||u.moves<=0||!land(s,a.to)) return 'move';
        const route=routeTo(s,u,a.to); if(!route.length)return 'move';
        u.moves-=route.reduce((sum,n)=>sum+moveCost(s,u,n),0);u.fortified=false;
        for(const n of route){u.tile=n;exploreRuin(s,u);reveal(s);} break;
      }
      case 'relieve': {
        const trade=relief(s,u).find(a1=>a1.tile===a.to);
        if(!trade)return 'move';
        const v=trade.ally;
        [u.tile,v.tile]=[v.tile,u.tile];
        u.moves-=trade.cost;v.moves-=trade.back;
        u.fortified=v.fortified=false;
        break;
      }
      case 'attack': {
        if(!u) return 'attack'; const preview=combatPreview(s,u,a.to); if(!preview) return 'attack';
        const target=unitAt(s,a.to), city=cityAt(s,a.to); u.moves=0; u.fortified=false;
        if(target&&target.owner!==p) {
          target.hp-=preview.damage;
          if(target.hp<=0) { removeUnit(s,target); event(s,'fallen',{owner:target.owner,item:target.kind}); }
          else u.hp-=preview.retaliation;
        } else {
          city.hp-=preview.damage;
          if(city.hp<=0&&preview.capture) {
            city.owner=p; city.name=s.cityNames[p]++; city.pop=Math.max(1,city.pop-1); city.food=0;
            city.project=null; city.progress={}; city.buildings=city.buildings.filter(b=>b!=='beacon'); city.hp=Math.ceil(cityMaxHp(city)/2); u.tile=city.tile;
            event(s,'captured',{owner:p,city:city.name});
          } else { city.hp=Math.max(1,city.hp); u.hp-=preview.retaliation; }
        }
        if(u.hp<=0) { removeUnit(s,u); event(s,'fallen',{owner:p,item:u.kind}); } break;
      }
      case 'wait':
        if(!u||u.moves<=0) return 'move'; u.moves=0; u.fortified=true; break;
      case 'found':
        if(!u||u.kind!=='settler'||u.moves<=0||!canFound(s,p,u.tile)) return 'site';
        addCity(s,p,u.tile); removeUnit(s,u); event(s,'founded',{owner:p}); break;
      case 'improve': {
        if(!u||!improvementOptions(s,u).includes(a.improvement)) return 'improvement';
        const d=IMPROVEMENTS[a.improvement]; if(f.gold<d.gold) return 'gold';
        f.gold-=d.gold; s.tiles[u.tile].improvement=a.improvement; u.moves=0; u.fortified=false; break;
      }
      default: return 'invalid';
    }
    reveal(s); checkVictory(s); return null;
  }
  function act(state,action,player=0) {
    const s=clone(state), error=perform(s,player,action);
    return error?{ok:false,error,state}:{ok:true,error:null,state:s};
  }
  function economy(s,p) {
    const f=s.players[p], e=empire(s,p);
    f.gold=Math.max(0,Math.min(99999,f.gold+e.gold)); f.science=Math.min(99999,f.science+e.science);
    for(const c of ownCities(s,p)) {
      const y=cityYield(s,c); c.food+=y.surplus;
      if(c.food<0) { c.food=0; if(c.pop>1) { c.pop--; event(s,'starved',{owner:p,city:c.name}); } }
      else if(c.pop<8&&c.food>=growthCost(c)) { c.food-=growthCost(c); c.pop++; event(s,'grew',{owner:p,city:c.name}); }
      if(c.pop===8) c.food=Math.min(c.food,growthCost(c));
      if(c.project==='wealth') f.gold=Math.min(99999,f.gold+y.production);
      else if(c.project==='study') f.science=Math.min(99999,f.science+Math.floor(y.production/2));
      else if(c.project&&canProject(s,c,c.project)) {
        c.progress[c.project]=Math.min(projectDef(c.project).cost,(c.progress[c.project]||0)+y.production); completeProject(s,c);
      }
      const besieged=ownUnits(s,1-p).some(u=>UNITS[u.kind].attack&&distance(u.tile,c.tile)===1);
      c.hp=Math.min(cityMaxHp(c),c.hp+(besieged?0:3));
    }
    for(const u of ownUnits(s,p)) if(u.fortified) u.hp=Math.min(UNITS[u.kind].hp,u.hp+(ownerAt(s,u.tile)===p?4:2));
    finishResearch(s,p); reveal(s); checkVictory(s);
  }
  function stepToward(s,u,target) {
    const possible=reachable(s,u); if(!possible.length) return false;
    // A reverse field avoids greedy traps around coastlines and friendly units.
    const field=Array(W*H).fill(Infinity), q=[target]; field[target]=0;
    for(let k=0;k<q.length;k++) for(const n of neighbors(q[k])) {
      if(land(s,n)&&s.explored[u.owner][n]&&field[n]===Infinity) { field[n]=field[q[k]]+1; q.push(n); }
    }
    possible.sort((a,b)=>field[a.tile]-field[b.tile]||a.cost-b.cost||a.tile-b.tile);
    const choice=possible[0];
    if(!Number.isFinite(field[choice.tile])||field[choice.tile]>=field[u.tile]) return false;
    return !perform(s,u.owner,{type:'move',unit:u.id,to:choice.tile});
  }
  function aiTurn(s,p=1) {
    if(s.result) return;
    const f=s.players[p], enemy=1-p;
    const threatened=ownUnits(s,enemy).some(u=>UNITS[u.kind].attack&&ownCities(s,p).some(c=>distance(c.tile,u.tile)<=3));
    const cities=ownCities(s,p);
    const policy=threatened||cities.some(c=>c.project==='beacon')?'industry':cities.some(c=>c.pop<2)?'growth':'scholarship';
    if((f.policy||'balanced')!==policy&&f.policyTurn!==s.turn) perform(s,p,{type:'policy',policy});
    const research=threatened||s.difficulty==='bold'?['agriculture','masonry','writing','bronze','currency','engineering','philosophy','astronomy']:['agriculture','writing','masonry','currency','philosophy','engineering','astronomy','bronze'];
    if(!f.research) { const tech=research.find(t=>canResearch(s,p,t)); if(tech) perform(s,p,{type:'research',tech}); }
    for(const c of ownCities(s,p)) if(!c.project||c.project==='wealth'||c.project==='study') {
      const units=ownUnits(s,p), armies=units.filter(u=>['warrior','guard','archer'].includes(u.kind));
      const targets=[
        threatened&&armies.length<ownCities(s,p).length+3?(hasTech(s,p,'bronze')?'guard':'warrior'):null,
        hasTech(s,p,'astronomy')?'beacon':null,
        units.some(u=>u.kind==='worker')?null:'worker',
        ownCities(s,p).length<(s.difficulty==='calm'?3:4)&&!units.some(u=>u.kind==='settler')?'settler':null,
        'granary','library','workshop','university',
        armies.length<(s.difficulty==='calm'?2:4)?(hasTech(s,p,'bronze')?'guard':'warrior'):null,
        'walls','study','wealth'
      ];
      const project=targets.find(id=>id&&canProject(s,c,id)); if(project) perform(s,p,{type:'queue',city:c.id,project});
      if(c.focus!=='balanced') perform(s,p,{type:'focus',city:c.id,focus:'balanced'});
    }
    // Settlers and workers go first so escorts do not deliberately block their goals.
    const order=ownUnits(s,p).slice().sort((a,b)=>(UNITS[a.kind].attack?1:0)-(UNITS[b.kind].attack?1:0)||a.id-b.id);
    for(const ref of order) {
      const u=s.units.find(v=>v.id===ref.id); if(!u||s.result||u.moves<=0) continue;
      for(let attempt=0;attempt<3&&u.moves>0&&!s.result;attempt++) {
        const attacks=attackTargets(s,u);
        if(attacks.length) { attacks.sort((a,b)=>(unitAt(s,a.tile)?.hp||99)-(unitAt(s,b.tile)?.hp||99)); perform(s,p,{type:'attack',unit:u.id,to:attacks[0].tile}); break; }
        if(u.kind==='settler') {
          if(canFound(s,p,u.tile)) { perform(s,p,{type:'found',unit:u.id}); break; }
          const field=paths(s,u,1000).cost;
          const sites=s.tiles.flatMap((_,n)=>canFound(s,p,n)&&s.explored[p][n]&&Number.isFinite(field[n])?[n]:[]);
          const rank=n=>s.tiles.reduce((v,_,j)=>v+(distance(n,j)<=2?(s.explored[p][j]?(land(s,j)?tileYield(s,j).food+tileYield(s,j).production:0):2):0),0)-field[n]*2-ownCities(s,enemy).filter(c=>s.explored[p][c.tile]).reduce((v,c)=>v+Math.max(0,6-distance(n,c.tile))*5,0);
          sites.sort((a,b)=>rank(b)-rank(a)||a-b); if(sites.length&&stepToward(s,u,sites[0])) continue;
        } else if(u.kind==='worker') {
          const options=improvementOptions(s,u).filter(id=>f.gold>=IMPROVEMENTS[id].gold);
          if(options.length) {
            const wanted=s.tiles[u.tile].terrain==='plain'?'farm':'mine';
            const id=options.includes(wanted)?wanted:options[0]; perform(s,p,{type:'improve',unit:u.id,improvement:id}); break;
          }
          const field=paths(s,u,1000).cost;
          const targets=s.tiles.flatMap((t,n)=>ownerAt(s,n)===p&&!t.improvement&&!cityAt(s,n)&&n!==u.tile&&Number.isFinite(field[n])&&Object.values(IMPROVEMENTS).some(d=>hasTech(s,p,d.tech)&&f.gold>=d.gold&&d.terrain.includes(t.terrain))?[n]:[]);
          targets.sort((a,b)=>field[a]-field[b]||a-b); if(targets.length&&stepToward(s,u,targets[0])) continue;
        } else if(u.kind==='scout') {
          const field=paths(s,u,1000).cost;
          const rank=n=>s.explored[p].reduce((v,seen,j)=>v+(!seen&&distance(n,j)<=2?4:0),0)+(s.tiles[n].ruin?10:0)-field[n]*.4;
          const targets=s.tiles.flatMap((t,n)=>land(s,n)&&s.explored[p][n]&&Number.isFinite(field[n])&&n!==u.tile?[n]:[]);
          targets.sort((a,b)=>rank(b)-rank(a)||a-b); if(targets.length&&rank(targets[0])>0&&stepToward(s,u,targets[0])) continue;
        } else {
          const enemies=ownUnits(s,enemy).filter(v=>visible(s,p)[v.tile]);
          const near=enemies.filter(v=>ownCities(s,p).some(c=>distance(c.tile,v.tile)<=4)).sort((a,b)=>distance(u.tile,a.tile)-distance(u.tile,b.tile))[0];
          const invasion=s.turn>=(s.difficulty==='calm'?42:s.difficulty==='bold'?22:32);
          const targets=near?[near.tile]:invasion?ownCities(s,enemy).filter(c=>s.explored[p][c.tile]).map(c=>c.tile):[];
          targets.sort((a,b)=>distance(a,u.tile)-distance(b,u.tile));
          if(targets.length&&stepToward(s,u,targets[0])) continue;
          // A small forward patrol reveals the shared frontier before an invasion.
          if(!targets.length&&s.turn>12) {
            const forward=idx(p?7:5,3+(u.id%3));
            if(s.explored[p][forward]&&stepToward(s,u,forward)) continue;
          }
        }
        perform(s,p,{type:'wait',unit:u.id}); break;
      }
      if(s.units.includes(u)&&u.moves>0&&!s.result) perform(s,p,{type:'wait',unit:u.id});
    }
  }
  function endTurn(state) {
    if(state.result) return {ok:false,error:'finished',state};
    const s=clone(state);
    economy(s,0);
    if(!s.result) aiTurn(s,1);
    if(!s.result) economy(s,1);
    checkVictory(s,true);
    // A resting unit remains fortified until it moves/attacks/works. This lets
    // both sides benefit from defense during the other side's next actions.
    if(!s.result) { s.turn++; for(const u of s.units) u.moves=UNITS[u.kind].move; }
    reveal(s); return {ok:true,error:null,state:s};
  }
  function legalActions(s,p=0) {
    if(s.result) return [];
    const actions=[];
    if(s.players[p].policyTurn!==s.turn) for(const policy of Object.keys(POLICIES)) if(policy!==(s.players[p].policy||'balanced')) actions.push({type:'policy',policy});
    for(const tech of Object.keys(TECH)) if(canResearch(s,p,tech)&&s.players[p].research!==tech) actions.push({type:'research',tech});
    for(const c of ownCities(s,p)) {
      for(const project of [...Object.keys(UNITS),...Object.keys(BUILDINGS),'wealth','study']) if(canProject(s,c,project)&&c.project!==project) actions.push({type:'queue',city:c.id,project});
      for(const focus of FOCUS) if(c.focus!==focus) actions.push({type:'focus',city:c.id,focus});
      const d=projectDef(c.project); if(d&&c.completedTurn!==s.turn&&s.players[p].gold>=Math.max(0,d.cost-(c.progress[c.project]||0))*3&&(!UNITS[c.project]||spawnTile(s,c)!==undefined)&&canProject(s,c,c.project)&&(c.progress[c.project]||0)<d.cost) actions.push({type:'rush',city:c.id});
    }
    for(const u of ownUnits(s,p)) if(u.moves>0) {
      for(const n of reachable(s,u)) actions.push({type:'move',unit:u.id,to:n.tile});
      for(const option of relief(s,u)) actions.push({type:'relieve',unit:u.id,to:option.tile});
      for(const a of attackTargets(s,u)) actions.push({type:'attack',unit:u.id,to:a.tile});
      for(const improvement of improvementOptions(s,u)) if(s.players[p].gold>=IMPROVEMENTS[improvement].gold) actions.push({type:'improve',unit:u.id,improvement});
      if(u.kind==='settler'&&canFound(s,p,u.tile)) actions.push({type:'found',unit:u.id});
      actions.push({type:'wait',unit:u.id});
    }
    return actions;
  }
  // Strict structural validation keeps damaged or hostile local saves out of the rules.
  function validate(s) {
    try {
      const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
      if(!s||s.version!==VERSION||!integer(s.seed,0,4294967295)||!SCENARIOS.includes(s.scenario)||!DIFFICULTIES.includes(s.difficulty)||!integer(s.turn,1,LIMIT)) return false;
      if(!Array.isArray(s.tiles)||s.tiles.length!==W*H||!s.tiles.every(t=>t&&['water','plain','forest','hill'].includes(t.terrain)&&(t.improvement===null||Object.hasOwn(IMPROVEMENTS,t.improvement))&&typeof t.ruin==='boolean'&&(t.terrain!=='water'||!t.improvement&&!t.ruin))) return false;
      if(!Array.isArray(s.players)||s.players.length!==2||!s.players.every(f=>f&&integer(f.gold,0,99999)&&integer(f.science,0,99999)&&integer(f.union,0,3)&&Array.isArray(f.tech)&&f.tech.length<=8&&new Set(f.tech).size===f.tech.length&&f.tech.every(t=>Object.hasOwn(TECH,t)&&TECH[t].requires.every(r=>f.tech.includes(r)))&&(f.research===null||Object.hasOwn(TECH,f.research)&&!f.tech.includes(f.research)&&TECH[f.research].requires.every(r=>f.tech.includes(r))))) return false;
      // Optional fields preserve v1 save compatibility without rewriting old snapshots.
      if(!s.players.every(f=>(f.policy===undefined||Object.hasOwn(POLICIES,f.policy))&&(f.policyTurn===undefined||integer(f.policyTurn,0,s.turn)))) return false;
      if(!Array.isArray(s.cities)||s.cities.length>12||!Array.isArray(s.units)||s.units.length>36||!integer(s.nextId,1,100000)||!Array.isArray(s.cityNames)||s.cityNames.length!==2||!s.cityNames.every(v=>integer(v,1,100000))) return false;
      if([0,1].some(p=>ownUnits(s,p).length>18)) return false;
      const ids=new Set(),cityTiles=new Set(),unitTiles=new Set();
      for(const c of s.cities) {
        if(!c||!integer(c.id,1,s.nextId-1)||ids.has(c.id)||!integer(c.owner,0,1)||!land(s,c.tile)||cityTiles.has(c.tile)||!integer(c.pop,1,8)||!integer(c.food,0,1000)||!integer(c.hp,1,100)||!FOCUS.includes(c.focus)||!integer(c.name,1,s.cityNames[c.owner]-1)||!integer(c.completedTurn,0,s.turn)) return false;
        ids.add(c.id); cityTiles.add(c.tile);
        if(!Array.isArray(c.buildings)||new Set(c.buildings).size!==c.buildings.length||!c.buildings.every(b=>Object.hasOwn(BUILDINGS,b))||c.hp>cityMaxHp(c)||!c.progress||typeof c.progress!=='object'||Array.isArray(c.progress)||!Object.entries(c.progress).every(([k,v])=>projectDef(k)&&hasTech(s,c.owner,projectDef(k).tech)&&integer(v,0,projectDef(k).cost))||(c.project!==null&&!projectDef(c.project)&&!['wealth','study'].includes(c.project))) return false;
        if(c.project&&projectDef(c.project)&&!hasTech(s,c.owner,projectDef(c.project).tech)||c.project==='study'&&!hasTech(s,c.owner,'writing')) return false;
      }
      if(s.cities.some((c,i)=>s.cities.some((b,j)=>i!==j&&distance(c.tile,b.tile)<3))) return false;
      for(const u of s.units) {
        if(!u||!integer(u.id,1,s.nextId-1)||ids.has(u.id)||!integer(u.owner,0,1)||!Object.hasOwn(UNITS,u.kind)||!land(s,u.tile)||unitTiles.has(u.tile)||!integer(u.hp,1,UNITS[u.kind].hp)||!integer(u.moves,0,UNITS[u.kind].move)||typeof u.fortified!=='boolean'||cityAt(s,u.tile)&&cityAt(s,u.tile).owner!==u.owner) return false;
        ids.add(u.id); unitTiles.add(u.tile);
      }
      if(!Array.isArray(s.explored)||s.explored.length!==2||!s.explored.every(a=>Array.isArray(a)&&a.length===W*H&&a.every(v=>typeof v==='boolean'))) return false;
      const logKeys=['begin','discovered','built','ruin','fallen','captured','founded','starved','grew'];
      if(!Array.isArray(s.log)||s.log.length>80||!s.log.every(e=>e&&integer(e.turn,1,s.turn)&&logKeys.includes(e.key)&&(e.owner===undefined||integer(e.owner,0,1))&&(e.item===undefined||Object.hasOwn(TECH,e.item)||projectDef(e.item))&&(e.city===undefined||integer(e.city,1,100000)))) return false;
      if(s.result!==null&&(!s.result||!integer(s.result.winner,-1,1)||!['science','expansion','conquest','deadline'].includes(s.result.reason)||s.result.turn!==s.turn)) return false;
      if(s.result===null&&(!ownCities(s,0).length||!ownCities(s,1).length)) return false;
      return true;
    } catch { return false; }
  }
  function serialize(s) { if(!validate(s)) throw new Error('Invalid civilization state'); return JSON.stringify({format:'pocket-civilization',version:VERSION,state:s}); }
  function deserialize(raw) {
    try { if(typeof raw!=='string'||raw.length>150000) return null; const e=JSON.parse(raw); return e?.format==='pocket-civilization'&&e.version===VERSION&&validate(e.state)?clone(e.state):null; } catch { return null; }
  }
  return Object.freeze({ W,H,LIMIT,VERSION,TECH,UNITS,BUILDINGS,IMPROVEMENTS,FOCUS,POLICIES,SCENARIOS,DIFFICULTIES,create,clone,idx,xy,distance,neighbors,random,ownCities,ownUnits,cityAt,unitAt,land,ownerAt,cityTerritory,visible,tileYield,cityYield,growthCost,cityMaxHp,empire,forecast,projectDef,canProject,canResearch,canFound,improvementOptions,improvementBlockers,worksites,reachable,relief,routeTo,attackTargets,combatPreview,act,endTurn,legalActions,validate,serialize,deserialize,
    // Same public command rules; useful for reproducible AI-vs-AI simulation.
    runAI(state,player=0) { const s=clone(state); aiTurn(s,player); return s; }
  });
});
