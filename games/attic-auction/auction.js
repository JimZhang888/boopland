'use strict';

const Auction = (() => {
  const step = 4;
  const initialFunds = [120, 86, 94];
  // Each archive starts with a standard example. The second sale shares this lot's maker clue.
  const lots = [
    { id: 'camera', type: 'optics', base: 40, opening: 20, changes: [16, 4, -8], tint: '#d6decd' },
    { id: 'teapot', type: 'ceramics', base: 36, opening: 16, changes: [12, -4, -12], tint: '#d9dfcf' },
    { id: 'map', type: 'paper', base: 32, opening: 24, changes: [12, -4, 4], tint: '#e4dbc5' },
    { id: 'binoculars', type: 'optics', base: 48, opening: 16, changes: [12, -8, -12], tint: '#dddcc7' },
    { id: 'bowl', type: 'ceramics', base: 40, opening: 20, changes: [16, 4, -8], tint: '#cfddd5' },
    { id: 'book', type: 'paper', base: 44, opening: 24, changes: [20, -8, 4], tint: '#ded6c6' }
  ];

  const catalogue = [...lots,
    { id:'scope', type:'optics', base:44, opening:20, changes:[16,-4,4], tint:'#dcd5c3' },
    { id:'lens', type:'optics', base:32, opening:16, changes:[12,4,-8], tint:'#ded6c7' },
    { id:'vase', type:'ceramics', base:48, opening:24, changes:[20,-8,4], tint:'#d2e1de' },
    { id:'jar', type:'ceramics', base:36, opening:16, changes:[12,-4,-8], tint:'#e2d0be' },
    { id:'print', type:'paper', base:40, opening:20, changes:[16,-4,4], tint:'#dfdeca' },
    { id:'card', type:'paper', base:28, opening:12, changes:[12,4,-8], tint:'#e4d6c9' }
  ];
  const days = [
    // The two target numbers are 0-based indices into the day's catalogue.
    { order:[0,1,2,3,4,5], pair:[2,5], goal:56, funds:initialFunds, favorites:['optics','ceramics'] },
    { order:[6,9,0,11,7,3], pair:[0,5], goal:60, funds:[140,84,80], favorites:['optics','paper'] },
    { order:[1,7,8,2,4,9], pair:[2,5], goal:64, funds:[136,96,104], favorites:['paper','ceramics'] },
    { order:[11,8,10,6,5,2], pair:[2,5], goal:72, funds:[144,108,104], favorites:['paper','optics'] },
    { order:[4,5,6,8,7,10], pair:[3,4], goal:80, funds:[160,112,112], favorites:['optics','ceramics'] }
  ];
  const premiums = [
    { optics: 12, ceramics: -12, paper: -12 },
    { optics: -8, ceramics: 16, paper: -16 }
  ];
  const valueOf = lot => lot.changes.reduce((sum, amount) => sum + amount, lot.base) + (lot.origin || 0);
  const verified = (day, seals) => {
    const distinct = new Set(seals).size;
    return [true, seals[0] === seals[2], distinct === 2, distinct === 3, distinct !== 2][day];
  };
  function inventory(day, code) {
    if (!day) return lots;
    let n = code + day * 37;
    const roll = max => {
      n = (Math.imul(1664525,n) + 1013904223) >>> 0;
      return Math.floor(n / 4294967296 * max);
    };
    const sequence = [0,1,2,3,4,5];
    for (let i=5; i>0; i--) {
      const j = roll(i+1);
      [sequence[j],sequence[i]] = [sequence[i],sequence[j]];
    }
    // The two named pieces always include at least one with documented provenance.
    const [first,last] = days[day].pair;
    if(sequence[first]>=3 && sequence[last]>=3) {
      const source=sequence.indexOf(0), destination=roll(2)?first:last;
      [sequence[source],sequence[destination]]=[sequence[destination],0];
    }
    return days[day].order.map((id,i) => {
      const item = catalogue[id];
      // Vary the provenance, never the physical condition described in the illustration.
      const a = roll(3), b = (a+1+roll(2))%3, c = 3-a-b;
      const triple = [a,a,a], unique = [a,b,c], pair = [[b,a,a],[a,b,a],[a,a,b]][roll(3)];
      const valid = sequence[i] < 3;
      const seals = [
        null,
        valid ? [a,roll(3),a] : [a,roll(3),b],
        valid ? pair : (roll(2) ? triple : unique),
        valid ? unique : (roll(3) ? pair : triple),
        valid ? (roll(2) ? triple : unique) : pair
      ][day];
      const origin = verified(day,seals) ? 16 : -16;
      return {...item, seals, origin, opening:item.opening + 4*roll(3)};
    });
  }
  function create(day,code) {
    return {day, code, items:inventory(day,code), contract:0, estimate:null,
      temperament:[0,4*(code%5-2),4*(Math.floor(code/5)-2)],
      phase:'inspect', index:0, funds:days[day].funds.slice(), sales:[],
      active:[true,true,true], leader:null, price:0, turn:0, events:[]};
  }
  const fresh = (random = () => .5) => create(0,Math.floor(random()*5)+5*Math.floor(random()*5));
  const current = s => s.items[s.index];
  const nextPrice = s => s.leader === null ? current(s).opening : s.price + step;
  function options(s) {
    const item = current(s), value = valueOf(item);
    const [,wear,repair] = item.changes;
    // Plausible alternatives omit a detail or mistake the file's provenance.
    return [value, s.day ? value - item.origin*2 : value-wear,
      value-repair].sort((a,b)=>a-b);
  }
  function start(s) {
    if (s.phase !== 'inspect') return;
    Object.assign(s, { phase:'bid', active:[true,true,true], leader:null, price:0, turn:0, events:[] });
  }
  function interest(s,actor,index=s.index,prior=s.sales) {
    const item = s.items[index], fav = days[s.day].favorites[actor-1], match = item.type === fav;
    if (!s.day) return item.base + premiums[actor-1][item.type];
    // Lin keeps a reserve until his last favorite. Yu pursues sets once she owns a match.
    const later = s.items.slice(index+1).some(it => it.type === fav);
    const set = prior.some(sale => sale.index<index && sale.buyer===actor && s.items[sale.index].type===item.type);
    return item.base + (match ? (actor===1?12:16) : -8)
      + (actor===1 && !match && later ? -12 : 0)
      + (actor===2 && set ? 12 : 0);
  }
  const limit = (s,actor) => Math.min(s.funds[actor],interest(s,actor)+s.temperament[actor]);
  // Intersect all earlier bid/pass observations with the possible mood offsets.
  function range(s, actor) {
    let low = -8, high = 8, left = days[s.day].funds[actor];
    for (const sale of [...s.sales, ...(s.phase==='bid'?[{index:s.index,events:s.events}]:[])]) {
      const base = interest(s, actor, sale.index);
      let price = s.items[sale.index].opening;
      for (const event of sale.events) {
        if (event.actor===actor && price<=left) {
          if (event.price===null) high = Math.min(high,price-base-step);
          else low = Math.max(low,price-base);
        }
        if (event.price!==null) price = event.price+step;
      }
      if (sale.buyer===actor) left-=sale.price;
    }
    return [low,high].map(mood => Math.max(0,Math.min(left,interest(s,actor)+mood)));
  }
  function settle(s) {
    if (s.phase !== 'bid') return;
    const caps = [s.funds[0],limit(s,1),limit(s,2)];
    if (s.leader !== null) s.funds[s.leader] -= s.price;
    s.sales.push({index:s.index, buyer:s.leader, price:s.price, value:valueOf(current(s)),
      events:s.events.slice(), estimate:s.estimate, caps});
    s.phase = 'reveal';
    s.turn = null;
  }
  function canJump(s){
    return s.phase==='bid' && s.active[0] && s.turn===0 && !s.events.some(e=>e.jump) &&
      nextPrice(s)+step<=s.funds[0];
  }
  function act(s, actor, action) {
    if (s.phase !== 'bid' || s.turn !== actor || !s.active[actor] || s.leader === actor) return false;
    const jump=action==='jump';
    if (jump && (actor!==0 || !canJump(s)))return false;
    if (action === 'raise' || jump) {
      const price = nextPrice(s)+(jump?step:0);
      if (price > s.funds[actor]) return false;
      s.leader = actor;
      s.price = price;
      s.events.push(jump?{actor,price,jump:true}:{actor,price});
    } else if (action === 'pass') {
      s.active[actor] = false;
      s.events.push({ actor, price: null });
    } else return false;
    for (let offset = 1; offset <= 3; offset++) {
      const candidate = (actor + offset) % 3;
      if (s.active[candidate] && s.leader !== candidate) {
        s.turn = candidate;
        return true;
      }
    }
    settle(s);
    return true;
  }
  function computer(s) {
    if (s.phase !== 'bid' || s.turn === 0) return false;
    return act(s, s.turn, nextPrice(s) <= limit(s,s.turn) ? 'raise' : 'pass');
  }
  // Counterfactual replay starts from the actual pre-lot wallets and earlier purchases.
  function winningBid(s,sale) {
    const sim = {...s,index:sale.index,phase:'inspect',sales:s.sales.slice(0,sale.index),funds:days[s.day].funds.slice()};
    for(const past of sim.sales) if(past.buyer!==null) sim.funds[past.buyer]-=past.price;
    start(sim);
    while(sim.phase==='bid') {
      if(sim.turn) computer(sim);
      else if(!act(sim,0,'raise')) return null;
    }
    return sim.price;
  }
  function next(s) {
    if (s.phase !== 'reveal') return;
    if (s.index + 1 === s.items.length) s.phase = 'summary';
    else {
      s.index++;
      Object.assign(s,{phase:'inspect',events:[],estimate:null,price:0,leader:null,turn:0,active:[true,true,true]});
    }
  }
  function contract(s,choice=s.contract) {
    const owned=s.sales.filter(r=>r.buyer===0);
    const goals=choice ? [1,2,3] : days[s.day].pair;
    const done=goals.map(goal=>choice ? owned.length>=goal : owned.some(r=>r.index===goal));
    return {goals,done,bonus:choice?28:36,complete:done.every(Boolean)};
  }
  function ledger(s) {
    const bought = s.sales.filter(sale => sale.buyer === 0);
    const spent = bought.reduce((sum, sale) => sum + sale.price, 0);
    const value = bought.reduce((sum, sale) => sum + sale.value, 0);
    const correct = s.sales.filter(r=>r.estimate===r.value).length;
    const request=contract(s), bonus=request.complete?request.bonus:0;
    const score=value-spent+bonus+correct*4;
    const badges=[score>=days[s.day].goal,request.complete,correct>=5];
    return {count:bought.length,value,spent,profit:value-spent,bonus,correct,score,badges};
  }
  // A compact save is a transcript. No financial, score or opponent fields are trusted.
  function pack(s) {
    return {day:s.day,code:s.code,contract:s.contract,phase:s.phase,
      moves:[...s.sales,...(['inspect','bid'].includes(s.phase)?[s]:[])].map(r=>{
        const move=[r.estimate,r.events.length,r.events.findIndex(e=>e.actor===0&&e.price===null)];
        const jump=r.events.findIndex(e=>e.jump);
        if(jump>=0)move.push(jump);
        return move;
      })};
  }
  function restore(data) {
    const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    if(!data||!integer(data.day,4)||!integer(data.code,24)||!integer(data.contract,1)
      ||!Array.isArray(data.moves)||!integer(data.moves.length,6)||!data.moves.length) return null;
    const s=create(data.day,data.code);
    s.contract=data.contract;
    for(const [i,m] of data.moves.entries()){
      if(!Array.isArray(m)||![3,4].includes(m.length)||!integer(m[1],100)||!Number.isInteger(m[2])||!integer(m[2]+1,m[1])||s.phase!=='inspect')return null;
      const [estimate,count,passed,jump]=m;
      if(m.length===4&&!integer(jump,count-1))return null;
      if(estimate!==null&&!options(s).includes(estimate))return null;
      s.estimate=estimate;
      const last=i===data.moves.length-1;
      if(!last||data.phase!=='inspect')start(s);
      for(let j=0;j<count;j++){
        if(s.phase!=='bid')return null;
        if(s.turn)computer(s);
        else if(!act(s,0,j===passed?'pass':j===jump?'jump':'raise'))return null;
      }
      if(!last||data.phase==='summary')next(s);
    }
    return s.phase===data.phase && JSON.stringify(pack(s).moves)===JSON.stringify(data.moves)?s:null;
  }
  function restoreTour(data) {
    if(data?.version!==1)return null;
    const saved=Array.isArray(data.records)?data.records.slice(0,days.length):[];
    // Replay every auction independently. A gap never moves a later ledger to another day.
    let session=restore(data.current), latest=null;
    if(session && session.day>saved.length)session=null;
    const records=saved.slice(0,session?session.day+1:days.length).map((r,i)=>{
      const s=restore(r);
      if(s?.phase!=='summary'||s.day!==i)return null;
      latest=s;
      return pack(s);
    });
    while(records.length>(session?.day||0)&&!records.at(-1))records.pop();
    if(!session)session=latest;
    return session?{session,records}:null;
  }
  return {lots,catalogue,days,initialFunds,step,valueOf,fresh,create,current,verified,options,start,nextPrice,restoreTour,
    canJump,act,computer,next,ledger,interest,limit,range,winningBid,contract,pack,restore};
})();
