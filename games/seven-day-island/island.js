/* A voyage is dealt up front. Store decisions, never derived inventory. */
(() => {
  'use strict';
  const DAYS = 7, TARGET = 24, TUTORIAL = 93;
  const jobs = ['water','food','wood','build','camp','signal'];
  const roles = ['skipper','scout','wright'];
  const lands = ['bay','grove','reef'];
  const costs = {
    clear: {water:2, food:2}, hot: {water:3, food:1},
    rain: {water:1, food:2}, wind: {water:2, food:3}
  };
  const index = i => Number.isInteger(i) && i >= 0 && i < 3;
  const validSeed = n => Number.isInteger(n) && n >= 0 && n <= 4294967295;

  function deal(seed) {
    let n = seed >>> 0;
    function roll(limit) {
      n = (Math.imul(1664525, n) + 1013904223) >>> 0;
      return Math.floor(n / 4294967296 * limit);
    }
    const skies = Object.keys(costs);
    return Array.from({length:DAYS}, (_, day) => {
      const weather = day === 0 ? 'clear' : skies[roll(skies.length)];
      const dice = [1 + roll(3), 2 + roll(4), 4 + roll(3)];
      for (let i = dice.length - 1; i > 0; i--) {
        const j = roll(i + 1);
        [dice[i], dice[j]] = [dice[j], dice[i]];
      }
      return {weather, dice};
    });
  }
  function newVoyage(seed = TUTORIAL, land = 'bay', role = 'skipper', guided = seed === TUTORIAL && land === 'bay' && role === 'skipper') {
    return {
      seed: seed >>> 0, land, role, guided, chart: deal(seed), day:1,
      stock: {water:5, food:5, wood:2, raft:0},
      tasks:[null,null,null], skill:null, trade:null, supply:'water',
      camp:false, fires:0, nextFire:1, result:null, survived:0, log:[]
    };
  }
  function assign(state, i, job) {
    if (state.result || !index(i) || !jobs.includes(job) || (job === 'camp' && state.camp) || (job === 'signal' && state.day < state.nextFire)) return false;
    state.tasks[i] = job;
    return true;
  }
  // Follow a carried die back through consecutive shifts. Never modify
  // the seed chart or trust a stored die value during replay.
  function dealt(state,day=state.day) {
    const roll=state.chart[day-1].dice.slice();
    const slot=day===state.day+1&&!state.result?state.trade:state.log[day-2]?.trade;
    if(day>1 && index(slot))roll[slot]=dealt(state,day-1)[slot];
    return roll;
  }
  function canTrade(state,i) {
    return index(i) && state.camp && !state.result && state.day<DAYS && state.skill===null &&
      dealt(state)[i]!==state.chart[state.day].dice[i];
  }
  function trade(state,i) {
    if(!canTrade(state,i))return false;
    state.trade=state.trade===i?null:i;
    return true;
  }
  function conditions(state, day = state.day) {
    const {weather} = state.chart[day-1], dice=dealt(state,day);
    // Chart 93's guided itinerary keeps its original rations.
    const chain = state.guided ? null : state.chart[day-2]?.weather;
    return {weather, dice, chain,
      water:costs[weather].water - Number(chain === 'rain'),
      food:costs[weather].food + Number(state.land === 'grove') + Number(chain === 'hot'),
      wood:Number(chain === 'wind')};
  }
  function hand(state, skill = state.skill) {
    const dice = dealt(state);
    if(index(state.trade)) {
      dice[state.trade]=state.chart[state.day].dice[state.trade];
      return dice;
    }
    if (index(skill)) {
      const next = (skill + 1) % 3;
      if (state.role === 'skipper') dice[skill] = 7 - dice[skill];
      if (state.role === 'scout') dice[skill] = Math.min(6,dice[skill]+2);
      if (state.role === 'wright') {
        const delta = Math.min(2,6-dice[skill],dice[next]-1);
        dice[next] -= delta;
        dice[skill] += delta;
      }
    }
    return dice;
  }

  // A single simulation powers action previews, warnings, dusk and replay.
  function inspect(state) {
    const {stock, tasks, fires, skill} = state;
    const dice = hand(state), cost = conditions(state);
    const gain = {water:0,food:0,wood:0,build:0,camp:0,signal:0};
    tasks.forEach((job,i) => { if (job) gain[job] += dice[i]; });
    if (state.land === 'grove' && gain.wood) gain.wood += 2;
    if (state.land === 'reef') {
      if (gain.food) gain.food += 2;
      if (gain.wood) gain.wood--;
    }
    let wood = stock.wood + cost.wood + gain.wood;
    const camp = state.camp || (gain.camp >= 4 && wood >= 3);
    const need = 5 + fires;
    const fuel = gain.signal === need ? 3 : 5;
    let issue = '', missing = 0;
    if (gain.camp && !camp) {
      issue = gain.camp < 4 ? 'lowCamp' : 'lowWood';
      missing = gain.camp < 4 ? 4-gain.camp : 3-wood;
    }
    if (camp && !state.camp) wood -= 3;
    const lit = state.day >= state.nextFire && camp && gain.signal >= need && wood >= fuel;
    if (gain.signal && !issue && !lit) {
      issue = !camp ? 'needCamp' : gain.signal < need ? 'lowSignal' : 'lowWood';
      missing = gain.signal < need ? need-gain.signal : fuel-wood;
    }
    if (lit) wood -= fuel;
    const repair = Math.min(gain.build, wood, TARGET-stock.raft);
    if (!issue && repair < gain.build && stock.raft + repair < TARGET) {
      issue = 'lowWood';
      missing = gain.build-repair;
    }
    const raw = {
      water:stock.water + gain.water + Number(camp && state.supply==='water') - cost.water - Number(skill!==null && state.role==='skipper'),
      food:stock.food + gain.food + Number(camp && state.supply==='food') - cost.food - Number(skill!==null && state.role==='scout')
    };
    const stockNext = {water:Math.max(0,raw.water),food:Math.max(0,raw.food),wood:wood-repair,raft:stock.raft+repair};
    const result = raw.water <= 0 || raw.food <= 0 ? 'depleted' : stockNext.raft === TARGET ? 'escaped'
      : fires + Number(lit) === 3 ? 'rescued' : state.day === DAYS ? 'stranded' : null;
    return {stock:stockNext,raw,cost,dice,gain,camp,lit,fires:fires+Number(lit),repair,need,fuel,issue,missing,result};
  }
  const forecast = state => inspect(state).stock;
  // Upper bound only: even with no rations and freely divisible pips, each
  // plank needs both a building pip and a log. Never promise a feasible route.
  function raftLimit(state,future) {
    let timber=future.stock.wood, pips=0;
    for (let day=state.day+1;day<=DAYS;day++) {
      const {dice,wood}=conditions(state,day);
      timber+=wood+(state.land==='grove'?2:0);
      pips+=dice.reduce((a,b)=>a+b,0);
      if (state.role==='skipper') pips+=Math.max(0,7-2*Math.min(...dice));
      if (state.role==='scout') pips+=2;
    }
    return Math.min(TARGET,future.stock.raft+Math.min(pips,Math.floor((pips+timber)/2)));
  }
  const plan = state => ({tasks:state.tasks.slice(),skill:state.skill,trade:state.trade??null,supply:state.supply});
  function endDay(state) {
    if (state.result || state.tasks.some(job=>!job)) return false;
    const {stock,camp,fires,result,lit} = inspect(state);
    if (lit) state.nextFire=state.day+2;
    state.log.push(plan(state));
    Object.assign(state,{stock,camp,fires,result,skill:null,trade:null,tasks:[null,null,null]});
    if (result !== 'depleted') state.survived = state.day;
    if (!result) state.day++;
    return true;
  }
  function setPlan(state,p) {
    if (!p || !Array.isArray(p.tasks) || p.tasks.length !== 3 ||
        !p.tasks.every(j=>j===null || (jobs.includes(j) && !(state.camp && j==='camp') && !(j==='signal' && state.day<state.nextFire))) ||
        !['water','food'].includes(p.supply) || (!state.camp && p.supply!=='water') ||
        (p.trade!=null && (p.skill!==null || !canTrade(state,p.trade))) ||
        !(p.skill===null || (index(p.skill) && hand(state,p.skill)[p.skill] !== hand(state,null)[p.skill]))) return false;
    Object.assign(state,plan(p));
    return true;
  }
  function save(state) {
    const {seed,land,role,guided,log} = state;
    return {seed,land,role,guided,log,draft:plan(state)};
  }
  function restore(record, until) {
    if (!record || !validSeed(record.seed) || !lands.includes(record.land) || !roles.includes(record.role) ||
        typeof record.guided !== 'boolean' || !Array.isArray(record.log) || record.log.length > DAYS ||
        (record.guided && (record.seed!==TUTORIAL || record.role!=='skipper' || record.land!=='bay'))) return null;
    const s = newVoyage(record.seed,record.land,record.role,record.guided);
    for (const row of record.log.slice(0,until)) {
      if (!setPlan(s,row) || !endDay(s)) return null;
    }
    if (until===undefined && !s.result && !setPlan(s,record.draft)) return null;
    return s;
  }
  const tutorialRoute = [
    ['water', 'wood', 'build'], ['wood', 'food', 'build'], ['water', 'food', 'wood'],
    ['wood', 'water', 'build'], ['food', 'build', 'wood'], ['build', 'water', 'wood'],
    ['water', 'build', 'food']
  ];
  const api = {DAYS,TARGET,TUTORIAL,jobs,roles,lands,costs,tutorialRoute,newVoyage,assign,forecast,endDay,
    hand,inspect,conditions,plan,save,restore,validSeed,raftLimit,trade,canTrade};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.Island = api;
})();
