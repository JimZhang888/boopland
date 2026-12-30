/* Summit Journal — deterministic, DOM-free climbing rules. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SummitEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1, PITCHES = 20, ROWS = 14, SPACING = 68, ROPE = 220;
  const LINES = ['fern','switch','glacier','daily'];
  const KITS = ['chalk','boots','folio'];
  const length = s => s.line === 'daily' ? 1 : PITCHES;
  const terrain = s => s.line === 'daily' ? LINES[1 + random(s.seed) % 2] : s.line || 'fern';
  const indexOf = s => s.line === 'daily' ? random(random(s.seed)) % PITCHES : s.pitch;
  const PACKS = Object.freeze({
    light: { food: 2, tea: 1, pitons: 3 },
    balanced: { food: 4, tea: 3, pitons: 5 },
    stocked: { food: 6, tea: 4, pitons: 7 }
  });
  // Property-key lookup alone coerces arrays and boxed strings into valid names.
  const validPack = pack => typeof pack === 'string' && Object.hasOwn(PACKS, pack);
  const WEATHER = Object.freeze({
    clear: { cost: 0, drain: 0, reach: 0 },
    breeze: { cost: 1, drain: .08, reach: 3 },
    rain: { cost: 2.5, drain: .2, reach: 4 },
    wind: { cost: 2, drain: .28, reach: 12 },
    snow: { cost: 3, drain: .3, reach: 7 },
    gust: { cost: 1, drain: .24, reach: 9 },
    frost: { cost: 2, drain: .26, reach: 5 }
  });
  const CYCLES = [
    ['clear', 'breeze', 'rain', 'clear'],
    ['rain', 'clear', 'breeze', 'rain'],
    ['wind', 'clear', 'wind', 'rain'],
    ['snow', 'wind', 'clear', 'snow']
  ];
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const copy = x => JSON.parse(JSON.stringify(x));
  function random(n) { n ^= n << 13; n ^= n >>> 17; n ^= n << 5; return n >>> 0 || 1; }
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const region = s => Math.floor(indexOf(s) / 5);
  function makePitch(seed, index, line = 'fern') {
    let n = ((seed >>> 0) ^ Math.imul(index + 1, 2654435761)) >>> 0 || 1;
    const rand = () => { n = random(n); return n / 4294967296; };
    const stage = Math.floor(index / 5), hands = [], feet = [];
    let x = 220 + Math.round(rand() * 30);
    for (let row = 0; row <= ROWS; row++) {
      if (row) x = clamp(x + Math.round((rand() - .5) * 46), 180, 280);
      const ledge = [0, 3, 6, 10, ROWS].includes(row);
      hands.push({ id: 'h' + row, x, y: row * SPACING, row,
        kind: ledge ? 'ledge' : stage > 0 && row % 3 === 2 ? 'crimp' : 'jug',
        sheltered: ledge && row !== 6, reward: null });
      if (row > 0 && row < ROWS) {
        const side = (row + index) % 2 ? -1 : 1;
        const reward = ({ 2: 'food', 5: 'tea', 8: 'pitons', 9: 'note' })[row] || null;
        hands.push({ id: 'b' + row, x: x + side * 58, y: row * SPACING + 18, row,
          kind: row === 9 ? 'loose' : reward ? 'ledge' : row % 2 ? 'crimp' : 'jug',
          sheltered: !!reward && row !== 9, reward });
      }
    }
    // The two other faces use shelves on opposite sides of a cleft.
    // A 128-unit jump exceeds every reach. The middle shelf is a real
    // traverse, with a choice of approaching it directly or via a rest.
    if (line !== 'fern') {
      const ice = line === 'glacier';
      const plans = ice ? [[2,8],[5,10],[2,5,10],[2,8,11],[2,5,8,11]]
                        : [[3],[6],[3,10],[3,6,10],[3,6,10,12]];
      const cuts = plans[(index % 5 + stage) % 5];
      let side = (index + (seed & 1)) % 2 ? 1 : -1;
      const at = (prefix,row) => hands.find(h => h.id === prefix + row);
      for (let row=0;row<=ROWS;row++) {
        const h=at('h',row), b=at('b',row);
        const bridge=cuts.includes(row);
        const offset=bridge || cuts.includes(row-1) ? 64 : 34 + Math.round(rand()*30);
        h.x=230 + side*offset;
        if (ice && row && row < ROWS && h.kind !== 'ledge') h.kind = row % 2 ? 'crimp' : 'jug';
        if (b) {
          b.x = bridge ? 230 : h.x + (cuts.includes(row-1) ? side : -side)*58;
          if (bridge) { b.kind='ledge'; b.sheltered=true; b.bridge=true; }
          if (ice && row % 3 === 1) b.kind='jug';
        }
        if (bridge) side *= -1;
      }
    }
    // Pick holds with a real two-row landing. Gaps in the ridge still need
    // a traverse. Mark the inside boot if there's only one reachable side.
    const starts = [[1,4,7,10,12],[1,3,6,9,12],[1,4,6,8,11],[1,3,5,8,11],[1,4,7,9,12]];
    const pattern = starts[(index + seed % starts.length) % starts.length];
    for (const h of hands) {
      const landing = hands.find(a => a.id === 'h' + (h.row + 2));
      if (h.row && landing && Math.abs(h.x-landing.x)<=72 &&
          (h.bridge || (h.id[0]==='h' ? pattern.includes(h.row) : !pattern.includes(h.row)))) {
        h.launch = h.id==='h1' && !index && line==='fern' ? 'R' :
          Math.abs(h.x-landing.x)>40 ? (landing.x<h.x?'L':'R') : rand()<.5?'L':'R';
        h.landing = landing.id;
      }
      if (line === 'glacier' && h.row) h.bonus = (index + h.row + (h.id[0]==='b'?1:0)) % 2 ? 'L' : 'R';
      feet.push({ id: 'f' + h.id + 'L', x: h.x - 30, y: h.y - 76, kind: 'wide', hand: h.id });
      feet.push({ id: 'f' + h.id + 'R', x: h.x + 30, y: h.y - 70,
        kind: (stage > 1 || line !== 'fern') && h.kind !== 'ledge' ? 'edge' : 'wide', hand: h.id });
    }
    return { index, stage, height: ROWS * SPACING, hands, feet };
  }
  // The renderer and the rules ask for the same geometry several times per frame.
  let cached, cacheLine, cacheSeed, cachePitch;
  function map(s) {
    if (s.seed!==cacheSeed || s.pitch!==cachePitch || s.line!==cacheLine) {
      cacheSeed=s.seed; cachePitch=s.pitch; cacheLine=s.line;
      cached = makePitch(s.seed, indexOf(s), terrain(s));
      for (const points of [cached.hands,cached.feet]) { points.forEach(Object.freeze); Object.freeze(points); }
      Object.freeze(cached);
    }
    return cached;
  }
  const hand = (s, id = s.hold) => map(s).hands.find(h => h.id === id);
  const foot = (s, id = s.foot) => map(s).feet.find(f => f.id === id);
  function newGame(seed = 17423, line = 'fern') {
    seed = Number.isInteger(seed) ? seed >>> 0 || 1 : 17423;
    return { version: VERSION, line: LINES.includes(line) ? line : 'fern', kit: 'chalk',
      seed, rng: random(seed), pitch: 0, phase: 'camp', paused: false,
      hold: 'h0', foot: 'fh0L', pending: null, stamina: 100, health: 100,
      inventory: copy(PACKS.balanced), warmth: 0, anchor: null,
      elapsed: 0, weatherClock: 0, moves: 0, falls: 0, catches: 0, rests: 0, rescues: 0,
      rested: [], start: null, collected: [], checkpoint: { pitch: 0, pack: 'balanced', collected: [], weatherClock: 0 },
      last: 'ready' };
  }
  function weather(s, future = 0) {
    const cycle = terrain(s) === 'switch' ? ['gust','clear','wind','gust','rain'] :
      terrain(s) === 'glacier' ? ['frost','snow','breeze','frost','clear'] : CYCLES[region(s)];
    const offset = indexOf(s) % 5;
    const slot = Math.floor((s.weatherClock + future) / 55);
    const id = cycle[(slot + offset) % cycle.length];
    return { id, ...WEATHER[id], direction: (slot+offset)%2 ? -1 : 1, remaining: 55 - (s.weatherClock + future) % 55 };
  }
  const weight = s => +(3 + s.inventory.food * .65 + s.inventory.tea * .5 + s.inventory.pitons * .4).toFixed(2);
  const reach = s => Math.max(83, 126 - weight(s) * .9 - region(s) * 1.2 - weather(s).reach - (100 - s.health) * .08);
  const footReach = s => 119 - weight(s) * .65 - weather(s).reach * .25;
  const isSafe = s => !s.pending && hand(s).kind === 'ledge';
  const active = s => s.phase === 'climbing' && !s.paused;
  const warmthFactor = s => s.warmth > 0 ? .35 : 1;
  // The planted boot, not an extra button or a timer, unlocks the next reach.
  const canLaunch = (h, f) => !!h?.launch && f?.hand === h.id && f.id.endsWith(h.launch);
  const isLeap = (s, id) => hand(s).landing === id && canLaunch(hand(s), foot(s));
  const par = s => 11 + Math.floor(map(s).hands.filter(h=>h.bridge).length/2);
  function canGrip(s, id) {
    if (!active(s) || s.pending) return false;
    const from = hand(s), to = hand(s, id);
    return !!to && to.id !== from.id && to.y >= from.y - 94 && (to.row-from.row===2 ? isLeap(s,id) : distance(from, to) <= reach(s) + 1e-8);
  }
  function canStep(s, id, targetId = s.pending) {
    if (!active(s) || !targetId) return false;
    const target = hand(s, targetId), next = foot(s, id), old = foot(s);
    return !!target && !!next && target.y - next.y >= 48 && target.y - next.y <= 100 &&
      Math.abs(target.x - next.x) <= 76 && distance(old, next) <= (isLeap(s,targetId) ? 163 : footReach(s) + 1e-8);
  }
  const gripCost = (s, id) => {
    const target = hand(s, id); if (!target) return Infinity;
    const w=weather(s), dx=target.x-hand(s).x;
    const headwind=w.id==='gust' && dx*w.direction < -30;
    const ice=w.id==='frost' && !target.sheltered;
    return Math.ceil(2.5 + distance(hand(s), target) / 32 + weight(s) * .17 + region(s) * .3 +
      (w.cost+(headwind?5:ice?3:0))*warmthFactor(s) +
      (target.kind==='crimp' && s.kit!=='chalk' ? 3 : target.kind==='loose' ? 2 : 0));
  };
  const stepCost = (s, id) => {
    const target = foot(s, id); if (!target) return Infinity;
    const hold=hand(s,s.pending || target.hand), bonus=hold?.bonus;
    const spring=canLaunch(hold,target) ? 2 : 0;
    return Math.max(1,spring+Math.ceil(2 + distance(foot(s), target) / 43 + weight(s) * .12 +
      weather(s).cost * .35 * warmthFactor(s) + (target.kind === 'edge' ? s.kit==='boots' ? -1 : 2 : 0)) -
      (bonus && id.endsWith(bonus) ? 4 : 0));
  };
  function risk(s, id) {
    if (hand(s, id)?.kind !== 'loose') return 0;
    if (s.kit==='folio' && protectedByRope({...s,pending:id})) return 0;
    return .22 + (['rain', 'snow'].includes(weather(s).id) ? .1 : 0) + (weight(s) > 10 ? .08 : 0);
  }
  // Shared by the touch controls, previews and route finder. Prefer a
  // natural pair, with a neighbouring support only if neither will reach.
  function supports(s,id) {
    const pair = ['L','R'].map(side=>foot(s,'f'+id+side)).filter(f=>f && canStep(s,f.id,id));
    return pair.length ? pair : map(s).feet.filter(f=>canStep(s,f.id,id));
  }
  function targets(s) {
    const m = map(s);
    if (s.pending) return supports(s,s.pending).map(f => ({
      ...f, cost: stepCost(s,f.id), launch: canLaunch(hand(s,s.pending),f)
    }));
    return m.hands.flatMap(h=>{
      if(!canGrip(s,h.id)) return [];
      const feet=supports(s,h.id);
      if(!feet.length)return [];
      const launch=feet.some(f=>canLaunch(h,f)) ? h.launch : null;
      return [{...h, launch, cost:gripCost(s,h.id),leap:isLeap(s,h.id),risk:risk(s,h.id)}];
    });
  }
  const protectedByRope = s => !!s.anchor && distance(hand(s, s.pending || s.hold), hand(s, s.anchor.hold)) <= ROPE;
  function fail(s, code = 'exhausted') {
    s.falls++;
    if (protectedByRope(s)) {
      const anchor = s.anchor;
      const drop = Math.max(0, hand(s, s.pending || s.hold).y - hand(s, anchor.hold).y);
      s.health = Math.max(0, s.health - Math.ceil(8 + drop / 22));
      s.hold = anchor.hold; s.foot = anchor.foot; s.pending = null; s.anchor = null;
      s.stamina = 36; s.catches++; s.last = 'caught';
      if (s.health <= 0) { s.phase = 'fallen'; s.last = 'injured'; }
    } else {
      s.phase = 'fallen'; s.pending = null; s.stamina = 0; s.health = 0; s.last = code;
    }
    return true;
  }
  function spend(s, cost) {
    s.stamina = Math.max(0, s.stamina - cost);
    if (s.stamina <= 0) { fail(s); return false; }
    return true;
  }
  function grip(s, id) {
    if (!canGrip(s, id)) { s.last = s.pending ? 'chooseFoot' : 'outOfReach'; return false; }
    // A geometrically reachable grip is offered only if a foot can support it.
    if (!supports(s,id).length) { s.last = 'noFoot'; return false; }
    const cost = gripCost(s, id), chance = risk(s, id);
    s.pending = id;
    if (!spend(s, cost)) return true;
    s.weatherClock += 2;
    if (chance) {
      s.rng = random(s.rng);
      if (s.rng / 4294967296 < chance) { fail(s, 'looseFall'); return true; }
    }
    s.last = 'chooseFoot'; return true;
  }
  function step(s, id) {
    if (!canStep(s, id)) { s.last = 'badFoot'; return false; }
    if (!spend(s, stepCost(s, id))) return true;
    s.hold = s.pending; s.pending = null; s.foot = id; s.moves++; s.weatherClock += 2;
    const h = hand(s), key = s.pitch + ':' + h.id;
    s.last = h.kind === 'ledge' ? 'ledgeReached' : 'moved';
    if (h.reward && !s.collected.includes(key)) {
      s.collected.push(key);
      if (h.reward==='note') s.stamina=Math.min(100,s.stamina+24);
      else s.inventory[h.reward] = Math.min(10, s.inventory[h.reward] + 1);
      s.last = 'found_' + h.reward;
    }
    if (h.id === 'h' + ROWS) {
      s.phase = s.pitch === length(s) - 1 ? 'won' : 'pitchEnd';
      s.last = s.phase === 'won' ? 'summit' : 'pitchDone';
    }
    return true;
  }
  // A planted boot can move independently, without re-gripping the rock,
  // rerolling a loose hold, or claiming its cache a second time.
  function otherBoot(s) {
    if (!active(s) || s.pending) return null;
    const here = hand(s), planted = foot(s);
    if (!here.row || planted.hand !== here.id) return null;
    const id = 'f' + here.id + (planted.id.endsWith('L') ? 'R' : 'L');
    if (!canStep(s, id, here.id)) return null;
    return {id, cost: stepCost(s, id), launch: canLaunch(here, foot(s,id))};
  }
  function pivot(s, id) {
    const change = otherBoot(s);
    if (!change || id !== change.id) return false;
    if (!spend(s, change.cost)) return true;
    s.foot = id; s.moves++; s.weatherClock += 2;
    s.last = change.launch ? 'jumpNow' : 'moved';
    return true;
  }
  function cancel(s) {
    if (!active(s) || !s.pending) return false;
    s.pending = null; s.last = 'cancelled'; return true;
  }
  // Visiting an old ledge or installing another piton never refills a rest.
  function recovery(s) {
    if (s.pending || s.rested.includes(s.hold)) return 0;
    if (isSafe(s)) return hand(s).reward ? 36 : 28;
    return s.anchor?.hold === s.hold ? 22 : 0;
  }
  function rest(s) {
    if (!active(s) || s.pending) { s.last = 'finishStep'; return false; }
    const gain = recovery(s);
    if (!gain) { s.last = s.rested.includes(s.hold) ? 'spentRest' : 'needLedge'; return false; }
    if (s.stamina >= 100) { s.last = 'fullStamina'; return false; }
    s.rested.push(s.hold);
    s.stamina = Math.min(100, s.stamina + gain);
    s.rests++; s.weatherClock += 12; s.last = 'rested'; return true;
  }
  function piton(s) {
    if (!active(s) || s.pending) { s.last = 'finishStep'; return false; }
    if (!s.inventory.pitons) { s.last = 'noPitons'; return false; }
    if (s.anchor?.hold === s.hold) { s.last = 'alreadyTied'; return false; }
    s.inventory.pitons--;
    if (!spend(s, 4)) return true;
    s.anchor = { hold: s.hold, foot: s.foot }; s.last = 'anchored'; return true;
  }
  function consume(s, item) {
    if (!active(s) || !['food', 'tea'].includes(item)) return false;
    if (!s.inventory[item]) { s.last = 'empty_' + item; return false; }
    if (item === 'food' && s.stamina === 100 && s.health === 100) { s.last = 'fullStamina'; return false; }
    s.inventory[item]--;
    s.stamina = Math.min(100, s.stamina + (item === 'food' ? 40 : 24));
    if (item === 'food') s.health = Math.min(100, s.health + 6);
    else s.warmth = 100;
    s.last = 'used_' + item; return true;
  }
  function tick(s, dt) {
    if (!active(s) || !Number.isFinite(dt) || dt <= 0) return false;
    dt = Math.min(dt, 1);
    s.elapsed += dt; s.weatherClock += dt; s.warmth = Math.max(0, s.warmth - dt);
    if (!isSafe(s)) {
      const drain = (s.pending ? .9 : .22) + weight(s) * .018 + weather(s).drain * warmthFactor(s);
      s.stamina = Math.max(0, s.stamina - drain * dt);
      if (!s.stamina) fail(s);
    }
    return true;
  }
  function rememberStart(s) {
    s.rested=[];
    s.start={inventory:copy(s.inventory), health:s.health, warmth:s.warmth, rng:s.rng,
      weatherClock:s.weatherClock, moves:s.moves, falls:s.falls, rests:s.rests, catches:s.catches};
  }
  // Restore only this attempt, including weather and RNG. Repeating an
  // identical move cannot reroll a fracture or duplicate supplies.
  function retry(s) {
    if(!s.start || !['climbing','fallen','won','pitchEnd'].includes(s.phase)) return false;
    Object.assign(s,copy(s.start),{hold:'h0',foot:'fh0L',pending:null,anchor:null,
      phase:'climbing',paused:false,stamina:100,rested:[],last:'ready'});
    s.collected=s.collected.filter(key=>!key.startsWith(s.pitch+':'));
    return true;
  }
  function leaveCamp(s, pack = 'balanced', kit = s.kit) {
    if (s.phase !== 'camp' || !validPack(pack) || !KITS.includes(kit)) return false;
    s.kit = kit;
    s.inventory = copy(PACKS[pack]); s.health = 100; s.stamina = 100; s.warmth = 0;
    s.checkpoint = { pitch: s.pitch, pack, collected: [...s.collected], weatherClock: s.weatherClock };
    s.phase = 'climbing'; s.paused = false; s.last = 'ready'; rememberStart(s); return true;
  }
  function nextPitch(s) {
    if (s.phase !== 'pitchEnd') return false;
    s.pitch++; s.hold = 'h0'; s.foot = 'fh0L'; s.pending = null; s.anchor = null;
    s.stamina = 100; s.rested = []; s.start = null; s.health = Math.min(100, s.health + 4);
    s.phase = s.pitch % 5 === 0 ? 'camp' : 'climbing';
    if (s.phase === 'camp') {
      s.stamina = 100; s.health = 100; s.warmth = 0;
      s.checkpoint = { pitch: s.pitch, pack: s.checkpoint.pack, collected: [...s.collected], weatherClock: s.weatherClock };
    }
    if(s.phase==='climbing') rememberStart(s);
    s.last = s.phase === 'camp' ? 'campReached' : 'ready'; return true;
  }
  function rescue(s) {
    if (s.phase === 'won' || !validPack(s.checkpoint?.pack)) return false;
    const cp = copy(s.checkpoint);
    s.pitch = cp.pitch; s.phase = 'camp'; s.paused = false;
    s.hold = 'h0'; s.foot = 'fh0L'; s.pending = null; s.anchor = null;
    s.stamina = 100; s.health = 100; s.warmth = 0; s.inventory = copy(PACKS[cp.pack]);
    s.rested=[]; s.start=null;
    s.collected = cp.collected; s.weatherClock = cp.weatherClock; s.rescues++; s.last = 'rescued';
    return true;
  }
  function pause(s, value = true) { s.paused = !!value; return s.paused; }
  // Both forecasts use actual legal stances. All edge weights stay positive,
  // so revisiting a cache cannot profit the search. Re-plan after each action.
  function guide(s, supplies=false) {
    if(s.phase!=='climbing') return [];
    const todo=[{at:{...s,paused:false},path:[],cost:0}];
    const best=new Map();
    while(todo.length) {
      todo.sort((a,b)=>b.cost-a.cost);
      const {at,path,cost,key}=todo.pop();
      if(at.hold==='h'+ROWS) return path;
      if(cost>(best.get(key)??Infinity)) continue;
      const options=at.pending ? [hand(at,at.pending)] :
        map(at).hands.filter(h=>canGrip(at,h.id) && !risk(at,h.id));
      for (const h of options) {
        const held={...at,pending:h.id};
        const grip=at.pending?0:gripCost(at,h.id);
        const fresh=h.kind==='ledge' && !s.rested.includes(h.id);
        const cache=h.reward && !s.collected.includes(s.pitch+':'+h.id);
        for (const f of supports(at,h.id)) {
          const effort=grip+stepCost(held,f.id);
          const weight=supplies ? Math.max(1,effort-(fresh?7:0)-(cache?12:0)) : 1000+effort;
          const total=cost+weight;
          const dest=h.id+':'+f.id;
          if(total>=(best.get(dest)??Infinity))continue;
          best.set(dest,total);
          todo.push({at:{...at,hold:h.id,foot:f.id,pending:null},cost:total,key:dest,
            path:[...path,{hold:h.id,foot:f.id,cost:effort}]});
        }
      }
    }
    return [];
  }
  function notes(s) { return s.collected.filter(key => key.endsWith(':b9')).length; }
  function serialize(s) { return JSON.stringify({ version: VERSION, state: s }); }
  function load(raw) {
    try {
      if (typeof raw !== 'string' || raw.length > 50000) return null;
      const data = JSON.parse(raw), s = data.state;
      if (data.version !== VERSION || !s || s.version !== VERSION) return null;
      if (!Object.hasOwn(s,'line') && !Object.hasOwn(s,'kit')) {
        s.line = 'fern'; s.kit = 'chalk';
      }
      if (!LINES.includes(s.line) || !KITS.includes(s.kit) || (s.line==='daily' && s.pitch!==0)) return null;
      const integer = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
      const number = (n, a, b) => Number.isFinite(n) && n >= a && n <= b;
      if (!integer(s.seed, 1, 4294967295) || !integer(s.rng, 1, 4294967295) || !integer(s.pitch, 0, 19)) return null;
      if (!['camp', 'climbing', 'pitchEnd', 'fallen', 'won'].includes(s.phase) || typeof s.paused !== 'boolean') return null;
      if (!number(s.stamina, 0, 100) || !number(s.health, 0, 100) || !number(s.warmth, 0, 100)) return null;
      if (!number(s.elapsed, 0, 1e7) || !number(s.weatherClock, 0, 1e7)) return null;
      if (!['moves', 'falls', 'catches', 'rests', 'rescues'].every(k => integer(s[k], 0, 1e6))) return null;
      if (!s.inventory || !Object.keys(PACKS.balanced).every(k => integer(s.inventory[k], 0, 10))) return null;
      const m = map(s), h = id => m.hands.find(x => x.id === id), f = id => m.feet.find(x => x.id === id);
      const stance = (hi, fi) => h(hi) && f(fi) && h(hi).y - f(fi).y >= 48 && h(hi).y - f(fi).y <= 100 && Math.abs(h(hi).x - f(fi).x) <= 76;
      if (!stance(s.hold, s.foot)) return null;
      if (s.pending !== null && (!h(s.pending) || s.pending === s.hold || (distance(h(s.hold), h(s.pending)) > 126 && !isLeap(s,s.pending)))) return null;
      if (s.anchor !== null && (!s.anchor || !stance(s.anchor.hold, s.anchor.foot))) return null;
      const validCollected = (keys, maxPitch) => Array.isArray(keys) && keys.length <= 80 && new Set(keys).size === keys.length && keys.every(key => {
        if (typeof key !== 'string' || !/^\d{1,2}:b[2589]$/.test(key)) return false;
        const [p, id] = key.split(':');
        return String(+p)===p && +p <= maxPitch && map({...s,pitch:+p}).hands.some(x => x.id === id && x.reward);
      });
      if (!validCollected(s.collected, s.pitch)) return null;
      const cp = s.checkpoint;
      if (!cp || !integer(cp.pitch, 0, 15) || cp.pitch % 5 || cp.pitch !== Math.floor(s.pitch / 5) * 5 ||
          !validPack(cp.pack) || !validCollected(cp.collected, cp.pitch - 1) ||
          !number(cp.weatherClock, 0, s.weatherClock) || cp.collected.some(x => !s.collected.includes(x))) return null;
      if (s.phase === 'climbing' && (!s.health || !s.stamina)) return null;
      if (s.phase === 'camp' && (s.pitch % 5 || s.hold !== 'h0' || s.pending)) return null;
      if (s.phase === 'climbing' && s.hold === 'h'+ROWS) return null;
      if (s.phase === 'pitchEnd' && (s.hold !== 'h' + ROWS || s.pitch === length(s)-1 || s.pending)) return null;
      if (s.phase === 'won' && (s.pitch !== length(s)-1 || s.hold !== 'h' + ROWS || s.pending)) return null;
      if (s.phase !== 'climbing' && s.pending) return null;
      const rested=Object.hasOwn(s,'rested') ? s.rested : [];
      if (!Array.isArray(rested) || rested.length>m.hands.length ||
          rested.some(id=>!h(id)) || new Set(rested).size!==rested.length) return null;
      const start=s.start;
      if(start!=null && (s.phase==='camp' || !start.inventory ||
          !Object.keys(PACKS.balanced).every(k=>integer(start.inventory[k],0,10)) ||
          !number(start.health,1,100) || !number(start.warmth,0,100) ||
          !number(start.weatherClock,cp.weatherClock,s.weatherClock) || !integer(start.rng,1,4294967295) ||
          !['moves','rests','catches','falls'].every(k=>integer(start[k],0,s[k])))) return null;
      const clean = newGame(s.seed,s.line); clean.kit = s.kit;
      for (const k of ['rng', 'pitch', 'phase', 'paused', 'hold', 'foot', 'pending', 'stamina', 'health', 'warmth', 'elapsed', 'weatherClock', 'moves', 'falls', 'catches', 'rests', 'rescues']) clean[k] = s[k];
      clean.rested=[...rested];
      if(start) {
        clean.start={inventory:{food:start.inventory.food,tea:start.inventory.tea,pitons:start.inventory.pitons}};
        for(const k of ['health','warmth','rng','weatherClock','moves','rests','catches','falls']) clean.start[k]=start[k];
      }
      clean.inventory = { food: s.inventory.food, tea: s.inventory.tea, pitons: s.inventory.pitons };
      clean.anchor = s.anchor ? { hold: s.anchor.hold, foot: s.anchor.foot } : null;
      clean.collected = [...s.collected]; clean.checkpoint = copy(cp); clean.last = 'loaded';
      return clean;
    } catch { return null; }
  }
  return Object.freeze({ VERSION, PITCHES, ROWS, SPACING, ROPE, PACKS, WEATHER, makePitch, newGame, map,
    LINES:Object.freeze(LINES), KITS:Object.freeze(KITS), length, terrain, indexOf,
    hand, foot, region, weight, reach, footReach, weather, isSafe, canGrip, canStep, gripCost, stepCost,
    risk, targets, protectedByRope, recovery, retry, isLeap, par, supports, grip, step, otherBoot, pivot, cancel, rest, piton, consume, tick, leaveCamp, nextPitch,
    rescue, pause, notes, serialize, load, distance, guide });
});
