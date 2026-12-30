/* Four authored weeks. Each lot keeps its original cost and expiry. */
(function (root) {
  'use strict';
  const flowers = ['tulip', 'daisy', 'rose', 'iris', 'carnation'];
  const life = [2, 3, 2, 1, 3];
  const bouquets = {
    morning: { stems: [2, 1, 0, 0, 0], price: 15 },
    letter:  { stems: [0, 1, 2, 0, 0], price: 21 },
    dusk:    { stems: [0, 0, 0, 2, 1], price: 18 },
    ribbon:  { stems: [1, 0, 1, 0, 1], price: 19 }
  };
  // Forecast range and actual footfall are separate. Weather and the two
  // festival market days are reflected in these fixed prices and requests.
  const week = [
    { sky:'sun',    festival:false, prices:[3,2,5,4,3], booked:['morning',1], walk:'morning', range:[1,2], arrivals:1 },
    { sky:'rain',   festival:false, prices:[4,2,5,3,2], booked:['dusk',1],    walk:'letter',  range:[0,1], arrivals:0 },
    { sky:'cloud',  festival:false, prices:[3,2,4,4,2], booked:['letter',1],  walk:'ribbon',  range:[1,2], arrivals:2 },
    { sky:'rain',   festival:false, prices:[2,2,4,3,3], booked:['morning',2], walk:'dusk',    range:[0,1], arrivals:1 },
    { sky:'sun',    festival:false, prices:[3,1,4,4,2], booked:['ribbon',1],  walk:'letter',  range:[1,3], arrivals:2 },
    { sky:'sun',    festival:true,  prices:[4,2,6,4,3], booked:['letter',2],  walk:'ribbon',  range:[2,4], arrivals:3 },
    { sky:'cloud',  festival:true,  prices:[4,2,5,3,2], booked:['dusk',2],    walk:'morning', range:[2,3], arrivals:2 }
  ];
  const capital = 36;
  const empty = () => flowers.map(() => 0);
  const sum = values => values.reduce((total, n) => total + n, 0);

  // The last stem is the accent. Changing it doesn't change the two core stems.
  const patterns = Object.keys(bouquets);
  Object.assign(bouquets, {
    lake: {stems:[0,1,0,2,0], price:18},
    picnic: {stems:[1,1,1,0,0], price:18},
    lantern: {stems:[0,0,1,0,2], price:20},
    snow: {stems:[0,1,0,1,1], price:19}
  });
  patterns.push('lake','picnic','lantern','snow');
  const accents = [1,1,4,4,1,0,2,1];
  const seasons = ['spring','summer','autumn','winter'];
  const tools = ['ice','cart','phone','silk'];
  const goals = [[70,'served',8],[145,'hearts',6],[220,'lostCost',8],[235,'hearts',10]];
  // sky, unit prices, reservation recipe/quantity, walk-in recipe/forecast/actual, two favourite accents
  const markets = [
    week.map((d,i)=>({...d, likes:[[4,2],[1,0],[0,1],[2,1],[1,4],[4,0],[0,2]][i]})),
    ...[
      [
        ['sun',  [3,2,5,2,3],4,2,1,[1,3],2,4,3],
        ['cloud',[2,2,4,3,3],5,1,0,[1,2],1,4,2],
        ['rain', [4,2,5,2,2],2,2,5,[0,1],1,2,3],
        ['sun',  [3,2,4,4,2],3,1,4,[1,3],3,1,4],
        ['rain', [3,1,4,2,3],1,2,2,[0,1],0,3,1],
        ['sun',  [4,2,5,3,2],5,2,4,[2,4],2,4,0],
        ['sun',  [3,2,5,3,3],4,2,3,[2,4],4,2,1]
      ],[
        ['rain', [3,1,4,3,2],6,2,2,[0,1],0,1,2],
        ['cloud',[2,2,5,4,2],3,2,6,[1,2],2,1,0],
        ['sun',  [3,1,5,4,3],5,2,1,[1,3],1,4,0],
        ['cloud',[2,2,4,3,2],0,2,5,[1,2],2,4,3],
        ['sun',  [4,1,5,3,2],6,2,0,[1,3],1,3,4],
        ['rain', [3,2,5,2,2],2,2,6,[1,3],2,0,1],
        ['sun',  [3,2,6,4,3],1,3,3,[2,4],3,4,1]
      ],[
        ['cloud',[4,2,5,3,3],7,2,1,[1,2],2,2,4],
        ['rain', [3,2,4,3,3],1,2,4,[0,1],1,0,4],
        ['sun',  [3,2,6,4,3],0,2,7,[1,3],1,3,2],
        ['rain', [4,1,5,3,2],6,2,5,[0,1],0,3,4],
        ['cloud',[3,2,5,4,2],3,2,2,[1,2],2,1,0],
        ['sun',  [4,2,6,4,3],5,3,7,[2,4],4,3,2],
        ['cloud',[3,2,5,3,3],7,3,3,[2,3],3,0,1]
      ]
    ].map(rows=>rows.map(([sky,prices,b,n,w,range,arrivals,a,c],i)=>({
      sky, prices, booked:[patterns[b],n], walk:patterns[w], range, arrivals, likes:[a,c], festival:i>=5
    })))
  ];
  const today = s=>markets[s.season][s.day];
  const limit = s=>s.tools.includes('cart') ? 4 : 3;
  function duration(s,i) {
    const heat = s.season===1 && today(s).sky==='sun' && [1,4].includes(i);
    return life[i] + Number(s.tools.includes('ice')) - Number(heat);
  }
  function start() {
    return {day:0, phase:'buy', cash:capital, stock:[], orders:[], ledger:[],
      opening:capital, spent:0, sales:0, season:0, tools:[], history:[], journal:[]};
  }
  function countStock(state) {
    const counts = empty();
    for (const lot of state.stock) counts[lot.kind] += lot.qty;
    return counts;
  }
  function quote(s, cart) {
    if (s.phase !== 'buy' || !Array.isArray(cart) || cart.length !== flowers.length ||
        !Array.from(cart).every(n=>Number.isSafeInteger(n) && n>=0)) return {error:'invalid'};
    if (cart.filter(Boolean).length>limit(s)) return {error:'maxKinds'};
    const cost = sum(cart.map((n,i)=>n*today(s).prices[i]));
    return cost > s.cash ? {error:'noCash',cost} : {cost};
  }
  function design(s, source, accent) {
    const d = today(s), booked = source==='booked', recipe = booked ? d.booked[0] : d.walk;
    const base = accents[patterns.indexOf(recipe)], like = d.likes[booked?0:1];
    accent ??= base;
    const stems = bouquets[recipe].stems.slice();
    stems[base]--;
    if (booked && s.season===3) stems[1]++;
    const core = stems.slice();
    stems[accent]++;
    const favorite = like===accent;
    const bonus = favorite ? (s.tools.includes('silk') ? 6 : 4)
      : accent===base || (s.season===2 && !booked) ? 0 : -3;
    const price = bouquets[recipe].price + bonus + (booked && s.season===3 ? 4 : 0);
    return {stems,core,accent,price,recipe,like,base,favorite};
  }
  function open(s,cart) {
    const bill = quote(s,cart);
    if (bill.error) return bill.error;
    const d = today(s);
    cart.forEach((qty,kind)=>{
      if (qty) s.stock.push({kind, qty, cost:d.prices[kind], expires:s.day+duration(s,kind)-1});
    });
    s.stock.sort((a,b)=>a.expires-b.expires);
    s.cash -= bill.cost;
    s.spent = bill.cost;
    s.phase = 'sell';
    s.orders = [];
    for (const [source,recipe,count] of [['booked',...d.booked],['walk',d.walk,d.arrivals]]) {
      for (let i=0;i<count;i++) {
        s.orders.push({id:(s.day+1)+'-'+(s.orders.length+1),source,recipe,paid:false});
      }
    }
    s.journal.push(['open',cart.slice()]);
    return null;
  }
  function canMake(s,recipe) {
    const have = countStock(s);
    return (typeof recipe==='string' ? bouquets[recipe] : recipe).stems.every((n,i)=>have[i]>=n);
  }
  function canBarter(s) {
    return s.phase==='sell' && s.journal.findLast(([k])=>k==='open'||k==='barter')?.[0]==='open';
  }
  function barter(s,from,to) {
    if(!canBarter(s)||from===to||![from,to].every(i=>Number.isInteger(i)&&flowers[i])||
        countStock(s)[from]<2)return false;
    // Oldest first. Both original purchase costs are at risk until
    // tonight, even if the borrowed stem is cheaper at the market.
    let need=2,cost=0;
    for(const lot of s.stock)if(lot.kind===from&&need){
      const n=Math.min(need,lot.qty);
      need-=n;lot.qty-=n;cost+=n*lot.cost;
    }
    s.stock=s.stock.filter(lot=>lot.qty);
    s.stock.unshift({kind:to,qty:1,cost,expires:s.day});
    s.journal.push(['barter',from,to]);
    return true;
  }
  function serve(s,id,accent) {
    const order = s.orders.find(o=>o.id===id);
    if (s.phase!=='sell' || !order || order.paid ||
        (accent!==undefined && (!Number.isInteger(accent) || !flowers[accent]))) return 'invalid';
    const bouquet = design(s,order.source,accent);
    if (!canMake(s,bouquet)) return 'shortStock';
    const needed = bouquet.stems.slice();
    for (const lot of s.stock) {
      const taken = Math.min(lot.qty,needed[lot.kind]);
      lot.qty -= taken;
      needed[lot.kind] -= taken;
    }
    s.stock = s.stock.filter(lot=>lot.qty);
    Object.assign(order,{paid:true, accent:bouquet.accent, price:bouquet.price, favorite:bouquet.favorite});
    s.sales += bouquet.price;
    s.cash += bouquet.price;
    s.journal.push(['serve',id,order.accent]);
    return null;
  }
  function close(s) {
    if (s.phase!=='sell') return false;
    const wilt = empty();
    let lostCost = 0;
    s.stock = s.stock.filter(lot=>{
      if (lot.expires>s.day) return true;
      wilt[lot.kind] += lot.qty;
      lostCost += lot.qty*lot.cost;
      return false;
    });
    s.ledger.push({opening:s.opening, spent:s.spent, sales:s.sales, closing:s.cash,
      served:s.orders.filter(o=>o.paid).length, requested:s.orders.length,
      hearts:s.orders.filter(o=>o.favorite).length, wilt,lostCost,carry:countStock(s)});
    s.phase = 'close';
    s.journal.push(['close']);
    return true;
  }
  function next(s) {
    if (s.phase!=='close') return false;
    if (s.day===6) s.phase='week';
    else {
      s.day++;
      s.phase='buy';
      s.opening=s.cash;
      s.spent=s.sales=0;
      s.orders=[];
    }
    s.journal.push(['next']);
    return true;
  }
  function result(s) {
    const [target,key,quota] = goals[s.season];
    const total = name=>sum(s.ledger.map(d=>d[name]));
    const profit = s.cash - (s.ledger[0]?.opening ?? s.opening);
    const stats = {served:total('served'),hearts:total('hearts'),lostCost:total('lostCost')};
    if (s.phase==='sell') {
      stats.hearts += s.orders.filter(o=>o.favorite).length;
      stats.served += s.orders.filter(o=>o.paid).length;
    }
    const passed = profit>=target && (key==='lostCost' ? stats[key]<=quota : stats[key]>=quota);
    const star = passed && stats.served>=Math.ceil(sum(markets[s.season].map(d=>d.booked[1]+d.arrivals))*.85)
      && stats.lostCost===0;
    return {...stats,profit,passed,star,target,key,quota};
  }
  function ending(s) {
    if (s.season!==3 || s.phase!=='week' || !result(s).passed) return null;
    const year = [...s.history,result(s)];
    if (year.every(r=>r.star)) return 'gold';
    return sum(year.map(r=>r.hearts))>=55 ? 'love' : 'corner';
  }
  function expand(s,tool) {
    if (s.phase!=='week' || !result(s).passed || s.season===3 ||
        !tools.includes(tool) || s.tools.includes(tool)) return false;
    s.history.push(result(s));
    s.season++;
    s.tools.push(tool);
    for (const lot of s.stock) lot.expires-=7;
    Object.assign(s,{day:0,phase:'buy',opening:s.cash,spent:0,sales:0,orders:[],ledger:[]});
    s.journal.push(['expand',tool]);
    return true;
  }
  // Rebuild every monetary and inventory field from successful actions only.
  function replay(journal) {
    if (!Array.isArray(journal) || journal.length>300) throw Error('journal');
    const s=start();
    for (const row of journal) {
      if (!Array.isArray(row)) throw Error('action');
      const [a,b,c]=row;
      const ok = a==='open' ? !open(s,b) : a==='serve' ? !serve(s,b,c) :
        a==='barter' ? barter(s,b,c) : a==='close' ? close(s) : a==='next' ? next(s) : a==='expand' && expand(s,b);
      if (!ok || JSON.stringify(row)!==JSON.stringify(s.journal.at(-1))) throw Error('invalid action');
    }
    return s;
  }
  function rewind(s,wholeWeek) {
    const cut = wholeWeek ? s.journal.findLastIndex(a=>a[0]==='expand')+1 :
      s.phase==='buy' ? s.journal.length : s.journal.findLastIndex(a=>a[0]==='open');
    return replay(s.journal.slice(0,cut));
  }
  // Plan one bundle at a time, reserving carried stems before buying new ones.
  function addPlan(s,cart,plan,source,preferred) {
    const max=source==='booked' ? today(s).booked[1] :
      s.tools.includes('phone') ? today(s).arrivals : today(s).range[1];
    if (plan.filter(p=>p[0]===source).length>=max) return {error:'complete'};
    const choice=design(s,source);
    const updated=[...plan,[source,preferred?choice.like:choice.base]];
    const needed=empty();
    for (const [src,accent] of updated) {
      design(s,src,accent).stems.forEach((qty,i)=>needed[i]+=qty);
    }
    const next=countStock(s).map((qty,i)=>Math.max(cart[i],needed[i]-qty));
    return {...quote(s,next),cart:next,plan:updated};
  }
  // 700f28e never wrote a save. Accept a raw snapshot from that engine as well.
  // Its ledger has no tickets. Reconstruct purchases from conservation of stems.
  function migrate(old) {
    if (!Number.isInteger(old.day) || old.day<0 || old.day>6 || !Array.isArray(old.ledger)) throw Error('legacy');
    const s=start();
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    for (let i=0;i<old.ledger.length;i++) {
      const row=old.ledger[i], d=week[i];
      const have=countStock(s);
      let found;
      for (let n=0;n<=d.booked[1];n++) {
        const m=row.served-n;
        if (!Number.isInteger(m)||m<0||m>d.arrivals) continue;
        const cart=have.map((qty,k)=>row.carry[k]+row.wilt[k]-qty+
          n*bouquets[d.booked[0]].stems[k]+m*bouquets[d.walk].stems[k]);
        const candidate=replay(s.journal);
        if (open(candidate,cart)) continue;
        for (const order of candidate.orders) {
          if (order.source==='booked'?n>0 && candidate.orders.indexOf(order)<n :
              candidate.orders.indexOf(order)<m+d.booked[1]) serve(candidate,order.id);
        }
        close(candidate);
        const {hearts,...actual}=candidate.ledger.at(-1);
        if (Object.keys(actual).every(k=>same(actual[k],row[k]))) { found=candidate; break; }
      }
      if (!found) throw Error('ledger');
      Object.assign(s,found);
      if (i<old.day || old.phase==='week') next(s);
    }
    if (old.phase==='sell') {
      const cart=countStock(old).map((qty,k)=>qty-countStock(s)[k]);
      for (const o of old.orders) if (o.paid) bouquets[o.recipe].stems.forEach((n,k)=>cart[k]+=n);
      if (open(s,cart)) throw Error('cart');
      for (const o of old.orders) if (o.paid && serve(s,o.id)) throw Error('order');
    }
    if (['cash','day','phase','opening','sales','spent'].some(k=>old[k]!==s[k]) ||
      !same(countStock(old),countStock(s))) throw Error('snapshot');
    return s;
  }
  // Nonbinding shopping choices can be repaired independently of the ledger.
  function restoreDraft(state,data) {
    const draft={cart:empty(),plan:[],ticket:null,accent:null,repaired:false};
    if (state.phase==='buy') {
      if (quote(state,data.cart).error) draft.repaired=true;
      else draft.cart=data.cart.slice();
    }
    if (['buy','sell'].includes(state.phase)) {
      if (!Array.isArray(data.plan) || data.plan.length>7) draft.repaired=true;
      else {
        draft.plan=data.plan.filter(p=>Array.isArray(p) && p.length===2 && ['booked','walk'].includes(p[0])
          && Number.isInteger(p[1]) && flowers[p[1]]);
        if (draft.plan.length!==data.plan.length) draft.repaired=true;
      }
    }
    if (state.phase==='sell') {
      const order=state.orders.find(o=>o.id===data.ticket);
      if (!order || !Number.isInteger(data.accent) || !flowers[data.accent] ||
          (order.paid && order.accent!==data.accent)) draft.repaired=true;
      else { draft.ticket=data.ticket; draft.accent=data.accent; }
    }
    return draft;
  }
  const api = {restoreDraft,addPlan,migrate,flowers,life,bouquets,week,capital,empty,sum,start,countStock,quote,open,canMake,
    canBarter,barter,serve,close,next,seasons,markets,tools,goals,today,duration,limit,design,result,ending,expand,replay,rewind};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.Florist=api;
})(globalThis);
