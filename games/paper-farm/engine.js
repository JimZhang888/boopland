(function (root) {
  'use strict';
  const CROPS = {
    wheat: { cost: 0, seconds: 16, yield: 3, level: 1, price: 4 },
    carrot: { cost: 6, seconds: 24, yield: 3, level: 2, price: 8 },
    berry: { cost: 12, seconds: 32, yield: 3, level: 3, price: 14 }
  };
  const ANIMALS = {
    chicken: { cost: 60, level: 1, input: { wheat: 1 }, output: 'egg', count: 2, seconds: 20 },
    cow: { cost: 150, level: 3, input: { wheat: 2 }, output: 'milk', count: 2, seconds: 28 }
  };
  const MACHINES = {
    mill: { cost: 75, level: 2, input: { wheat: 2 }, output: 'flour', count: 1, seconds: 12 },
    oven: { cost: 120, level: 3, input: { flour: 1, egg: 1 }, output: 'bread', count: 1, seconds: 20 },
    kettle: { cost: 160, level: 4, input: { berry: 2 }, output: 'jam', count: 1, seconds: 22 }
  };
  const PRICES = { wheat: 4, carrot: 8, berry: 14, egg: 12, milk: 20, flour: 20, bread: 48, jam: 48 };
  const ORDERS = [
    { needs: { wheat: 3 }, coins: 35 },
    { needs: { wheat: 3, egg: 2 }, coins: 65 },
    { needs: { carrot: 3, flour: 1 }, coins: 80 },
    { needs: { flour: 2, egg: 2 }, coins: 95 },
    { needs: { berry: 3, milk: 2 }, coins: 125 },
    { needs: { bread: 2, carrot: 3 }, coins: 160 },
    { needs: { jam: 2, milk: 2 }, coins: 180 },
    { needs: { bread: 2, jam: 2, milk: 2 }, coins: 260 }
  ];
  // A page turns only when the player chooses to sleep. All time in seconds.
  const NIGHT = 36, LABOR = 5, DAYS = 8, GOAL = 750;
  const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  const WEATHER = ['sun','rain','wind','sun', 'heat','sun','rain','heat',
    'wind','sun','rain','wind', 'frost','wind','sun','frost'];
  const FAIRS = [
    { needs:{ carrot:3, flour:1 }, coins:112 },
    { needs:{ berry:3, milk:2 }, coins:166 },
    { needs:{ bread:2, egg:2 }, coins:215 },
    { needs:{ jam:2, milk:2 }, coins:246 }
  ];
  // Two visitors a day. Freeze their requests at dawn so levelling up cannot move a goal.
  const REQUESTS = [
    [{wheat:4},{carrot:4},{berry:4},{jam:1,berry:2},{carrot:4,jam:1}],
    [{egg:2},{egg:2,wheat:3},{egg:2,milk:2},{milk:4},{bread:1,milk:2}],
    [{wheat:6},{flour:2},{bread:1},{bread:1,flour:1},{bread:2,jam:1}]
  ];
  const season = day => Math.floor((day-1)/4)%4;
  const weather = day => WEATHER[(day-1)%16];
  const special = day => ['carrot','berry','wheat','milk'][season(day)];
  const fair = s => FAIRS[season(s.day)];
  const customers = s => [0,1].map(i => {
    const id = (s.day+i-1)%3, needs = REQUESTS[id][s.tier-1];
    const value = Object.entries(needs).reduce((total,[k,n]) => total+PRICES[k]*n,0);
    return {id,needs,coins:Math.ceil(value*1.5)+10};
  });
  const book = () => ({ sales:0, contracts:0, guests:0, festivals:0, seeds:0, capital:0 });
  const net = b => b.sales+b.contracts+b.guests+b.festivals-b.seeds-b.capital;
  function post(s, key, coins) {
    s.today[key] += Math.abs(coins);
    s.coins += coins;
  }
  const create = (trial = false) => ({ version:2, trial, day:1, finished:false, labor:LABOR,
    today:book(), lastGuest:null, history:[], hearts:[0,0,0], ribbons:[0,0,0,0], tier:1,
    coins:100, delivered:0, harvested:0, made:0, watered:0,
    inventory:Object.fromEntries(Object.keys(PRICES).map(k => [k,k === 'wheat' ? 2 : 0])),
    plots:Array.from({length:9}, (_,i) => ({open:i<3,crop:null,left:0,watered:false,last:null,rich:false,count:0})),
    animals:Object.fromEntries(Object.keys(ANIMALS).map(k => [k,{owned:false,active:false,left:0,duration:0,count:0}])),
    machines:Object.fromEntries(Object.keys(MACHINES).map(k => [k,{owned:false,active:false,left:0,duration:0,ready:0,queue:[]}])) });
  const level = s => Math.min(5,1+Math.floor(s.delivered/2));
  const order = s => ORDERS[s.delivered%ORDERS.length];
  const canPay = (s,input) => Object.entries(input).every(([k,n]) => s.inventory[k]>=n);
  const pay = (s,input,sign=1) => Object.entries(input).forEach(([k,n]) => { s.inventory[k]-=n*sign; });
  const landCost = s => 25+(s.plots.filter(p=>p.open).length-3)*15;
  const price = (s,k) => PRICES[k]+(k==='wheat' && s.hearts[0]>=2 ? 2 : 0);
  const win = s => s.delivered>=4 && s.ribbons[0]>0 && s.ribbons[1]>0 && s.coins-100>=GOAL;
  const owns = (obj,id) => typeof id==='string' && Object.hasOwn(obj,id);
  const ready = u => u.ready + Number(u.active && !u.left);
  const full = u => u.ready+Number(u.active)+u.queue.length>=3;
  function planting(s,p,crop) {
    const sky = weather(s.day);
    const soil = p.rich ? 1 : !p.last ? 0 : p.last===crop ? -1 : 1;
    const count = CROPS[crop].yield+soil+Number(special(s.day)===crop);
    const watered = sky==='rain';
    const left = CROPS[crop].seconds*(watered ? .6 : sky==='frost' ? 1.25 : 1);
    return {crop,count,left,watered};
  }
  function batch(s,id) {
    const animal = owns(ANIMALS,id), def = animal ? ANIMALS[id] : MACHINES[id];
    const sky = weather(s.day);
    const bonus = animal && s.hearts[1]>=2 ? 1 : 0;
    const count = def.count+bonus+Number(def.output===special(s.day));
    const speed = animal ? (sky==='heat' ? 1.5 : sky==='wind' ? .75 : 1)
      : (s.hearts[2]>=2 ? .75 : 1)*(sky==='wind' && id==='mill' ? .5 : 1);
    return {count, left:def.seconds*speed};
  }
  function nextDay(s) {
    if (s.trial && s.day===DAYS) { s.finished=true; return win(s) ? 'won' : 'lost'; }
    tick(s,NIGHT);
    for (const p of s.plots) if (p.open&&!p.crop) p.rich=true;
    s.history.push(s.today);
    if (s.history.length>16) s.history.shift();
    s.today=book(); s.lastGuest=null; s.day++; s.labor=LABOR; s.tier=level(s);
    return 'morning';
  }
  // Keep one unit from a ripe harvest as compost for a neighbouring bed.
  // Fertility lasts for a single crop and never stacks with rotation.
  function canMulch(s,from,to) {
    if(s.finished||!Number.isInteger(from)||!Number.isInteger(to))return false;
    const a=s.plots[from],b=s.plots[to];
    if(!a?.crop||a.left||!b?.open||b.rich)return false;
    if(Math.abs(from%3-to%3)+Math.abs(Math.floor(from/3)-Math.floor(to/3))!==1)return false;
    return !b.crop || (b.left>0 && b.count<5 && (!b.last || b.last===b.crop));
  }
  function act(s,action,id,crop) {
    if (s.finished) return 'invalid';
    if (action==='sleep') return nextDay(s);
    const p = Number.isInteger(id) && s.plots[id];
    if (action==='land') {
      if (!p || p.open) return 'invalid';
      const cost=landCost(s);
      if (s.coins<cost) return 'money';
      post(s,'capital',-cost); p.open=true; return 'tilled';
    }
    const tired = s.trial && !s.labor;
    if (action==='plant') {
      if (!p?.open || p.crop || !owns(CROPS,crop)) return 'invalid';
      const d=CROPS[crop];
      if (level(s)<d.level) return 'locked';
      if (s.coins<d.cost) return 'money';
      if (tired) return 'tired';
      if (s.trial) s.labor--;
      post(s,'seeds',-d.cost);
      Object.assign(p,planting(s,p,crop));
      return p.watered ? 'rainSow' : 'planted';
    }
    if (action==='water') {
      if (!p?.crop || !p.left || p.watered) return 'invalid';
      p.left*=.6; p.watered=true; s.watered++; return 'watered';
    }
    if (action==='harvest' || action==='mulch') {
      if (!p?.crop || p.left) return 'invalid';
      const mulch=action==='mulch';
      if (mulch) {
        if (!canMulch(s,id,crop)) return 'invalid';
        const bed=s.plots[crop];
        if (bed.crop) bed.count=Math.min(5,bed.count+(bed.last ? 2 : 1));
        bed.rich=true;
      }
      s.inventory[p.crop]+=p.count-Number(mulch); s.harvested++;
      Object.assign(p,{last:p.crop,rich:false,crop:null,left:0,watered:false,count:0});
      return mulch ? 'mulched' : 'harvested';
    }
    if (action==='sell' || action==='sellAll') {
      if (!owns(PRICES,id) || !s.inventory[id]) return 'invalid';
      const n=action==='sell' ? 1 : s.inventory[id];
      s.inventory[id]-=n; post(s,'sales',n*price(s,id)); return 'sold';
    }
    if (action==='guest') {
      const req=customers(s).find(x=>x.id===id);
      if (!req || s.today.guests) return 'invalid';
      if (!canPay(s,req.needs)) return 'ingredients';
      pay(s,req.needs); post(s,'guests',req.coins); s.hearts[id]++; s.lastGuest=id;
      return s.hearts[id]===2 ? 'friend' : 'delivered';
    }
    if (action==='fair') {
      const req=fair(s);
      if (s.day%4 || s.today.festivals) return 'invalid';
      if (!canPay(s,req.needs)) return 'ingredients';
      pay(s,req.needs); post(s,'festivals',req.coins); s.ribbons[season(s.day)]++;
      return 'festivalDone';
    }
    if (action==='deliver') {
      const req=order(s);
      if (!canPay(s,req.needs)) return 'ingredients';
      pay(s,req.needs); post(s,'contracts',req.coins); s.delivered++;
      return s.delivered===8 ? 'prosperous' : 'delivered';
    }
    const animal=owns(ANIMALS,id);
    if (!animal && !owns(MACHINES,id)) return 'invalid';
    const d=animal ? ANIMALS[id] : MACHINES[id], u=animal ? s.animals[id] : s.machines[id];
    if (action==='buy') {
      if (u.owned) return 'invalid';
      if (level(s)<d.level) return 'locked';
      if (s.coins<d.cost) return 'money';
      post(s,'capital',-d.cost); u.owned=true; return 'bought';
    }
    if (!u.owned) return 'invalid';
    if (action==='cancelBatch') {
      if (animal || !u.queue.length) return 'invalid';
      if (u.queue.pop().day===s.day && s.trial) s.labor++;
      pay(s,d.input,-1); return 'refunded';
    }
    if (action==='produce' || action==='queue') {
      if (action==='produce' ? u.active : animal || !u.active || !u.left || full(u)) return 'invalid';
      if (tired) return 'tired';
      if (!canPay(s,d.input)) return 'ingredients';
      pay(s,d.input); if (s.trial) s.labor--;
      const {left,count}=batch(s,id);
      if (action==='queue') { u.queue.push({day:s.day,left}); return 'queued'; }
      u.active=true; u.left=left; u.duration=left;
      if (animal) u.count=count;
      return 'started';
    }
    if (action==='collect') {
      if (!u.active || (animal ? u.left : !ready(u))) return 'invalid';
      s.inventory[d.output]+=animal ? u.count : ready(u);
      s.made+=animal ? 1 : ready(u);
      if (animal) u.count=0; else u.ready=0;
      if (!u.left) { u.active=false; u.duration=0; }
      return 'collected';
    }
    return 'invalid';
  }
  function tick(s,seconds) {
    if (s.finished || !Number.isFinite(seconds) || seconds<=0) return;
    for (const p of s.plots) if (p.crop) p.left=Math.max(0,p.left-seconds);
    for (const u of Object.values(s.animals)) if (u.active) u.left=Math.max(0,u.left-seconds);
    for (const u of Object.values(s.machines)) {
      if (!u.active) continue;
      let dt=seconds;
      while (u.queue.length && dt>=u.left) {
        dt-=u.left; u.ready++; u.left=u.queue.shift().left; u.duration=u.left;
      }
      u.left=Math.max(0,u.left-dt);
    }
  }
  function restore(raw) {
    try {
      const s=typeof raw==='string' ? JSON.parse(raw) : raw;
      const integer=(n,max=1e9)=>Number.isSafeInteger(n) && n>=0 && n<=max;
      const timer=(n,max)=>Number.isFinite(n) && n>=0 && n<=max;
      const bool=v=>typeof v==='boolean';
      const list=(a,length,check)=>Array.isArray(a) && a.length===length && Array.from(a).every(check);
      if (!s || ![1,2].includes(s.version)) return null;
      const old=s.version===1, clean=create();
      for (const k of ['coins','delivered','harvested','made','watered']) {
        if (!integer(s[k])) return null;
        clean[k]=s[k];
      }
      for (const k of Object.keys(PRICES)) {
        if (!integer(s.inventory[k])) return null;
        clean.inventory[k]=s.inventory[k];
      }
      clean.tier=level(s);
      if (!old) {
        if (!bool(s.trial) || !bool(s.finished) || !integer(s.day,s.trial ? DAYS : 1e9) || !s.day ||
          (s.finished && !(s.trial && s.day===DAYS)) || !integer(s.labor,LABOR) ||
          !integer(s.tier,level(s)) || !s.tier || !list(s.hearts,3,v=>integer(v,s.day)) ||
          !list(s.ribbons,4,(v,i)=>integer(v,Math.floor((s.day+12-4*i)/16)))) return null;
        const keys=Object.keys(book()), valid=b=>b && keys.every(k=>integer(b[k]));
        if (!valid(s.today) || !list(s.history,Math.min(16,s.day-1),valid)) return null;
        const copy=b=>Object.fromEntries(keys.map(k=>[k,b[k]]));
        Object.assign(clean,{trial:s.trial,day:s.day,finished:s.finished,tier:s.tier,labor:s.labor,
          hearts:[...s.hearts],ribbons:[...s.ribbons],today:copy(s.today),history:s.history.map(copy)});
        if (s.today.guests) {
          const who=customers(s).find(req=>req.id===s.lastGuest && req.coins===s.today.guests);
          if (!who || !s.hearts[who.id]) return null;
          clean.lastGuest=who.id;
        }
        if (s.trial && s.coins!==100+[...s.history,s.today].reduce((v,b)=>v+net(b),0)) return null;
      }
      if (!list(s.plots,9,(p,i)=>{
        if (!p || !bool(p.open) || (i<3 && !p.open) || !bool(p.watered)) return false;
        if (p.crop===null ? p.left!==0 || p.watered : !p.open || !owns(CROPS,p.crop) ||
          level(s)<CROPS[p.crop].level || !timer(p.left,CROPS[p.crop].seconds*(old ? 1 : 1.25))) return false;
        const {open,crop,left,watered}=p;
        const last=old ? null : p.last, rich=old ? false : p.rich, count=old ? (crop ? 3 : 0) : p.count;
        if (!bool(rich) || (!open && (rich || last!==null)) || (last!==null && !owns(CROPS,last)) ||
            !integer(count,5) || (crop ? count<2 : count!==0)) return false;
        clean.plots[i]={open,crop,left,watered,last,rich,count};
        return true;
      })) return null;
      for (const [group,defs] of [['animals',ANIMALS],['machines',MACHINES]]) {
        const animal=group==='animals';
        for (const [id,d] of Object.entries(defs)) {
          const {owned,active,left,count,ready,queue}=s[group][id];
          if (!bool(owned) || !bool(active) || !timer(left,d.seconds*(animal && !old ? 1.5 : 1)) ||
            (!owned && active) || (owned && level(s)<d.level) || (!active && left)) return null;
          const u=clean[group][id];
          const duration=old ? (active ? d.seconds : 0) : s[group][id].duration;
          if (!timer(duration,d.seconds*(animal ? 1.5 : 1)) || duration<left || !!duration!==active) return null;
          Object.assign(u,{owned,active,left,duration});
          if (animal) {
            u.count=old ? (active ? d.count : 0) : count;
            if (!integer(u.count,4) || (active ? u.count<2 : u.count!==0)) return null;
          } else if (!old) {
            if (!integer(ready,2) || !Array.isArray(queue) || ready+queue.length>2 ||
              (!active && ready) || (!left && queue.length) ||
              !list(queue,queue.length,q=>q && integer(q.day,s.day) && q.day && timer(q.left,d.seconds) && q.left)) return null;
            u.ready=ready; u.queue=queue.map(({day,left})=>({day,left}));
          }
        }
      }
      return clean;
    } catch { return null; }
  }
  // A single broken entry in an ordinary farm should not discard unrelated work.
  // Never reconstruct a trial, financial totals, inventory, or production timers.
  function recoverHome(raw) {
    let s;
    try { s=JSON.parse(raw); } catch { return null; }
    if (s?.version!==2 || s.trial!==false || !Number.isSafeInteger(s.day) || s.day<1) return null;
    const intact=restore(s);
    if (intact) return intact;
    const defaults=create(), count=Math.min(16,s.day-1);
    const fields=[['history',count,book],['ribbons',4,()=>0],['plots',9,i=>defaults.plots[i]]];
    for (const [name,n,empty] of fields) {
      const entries=s[name];
      if (!Array.isArray(entries)) continue;
      if (name==='history' && entries.length===n+1) {
        const keys=Object.keys(book());
        const i=entries.findIndex(row=>!row || !keys.every(k=>Number.isSafeInteger(row[k]) && row[k]>=0 && row[k]<=1e9));
        if (i!==-1) return restore({...s,history:entries.filter((_,j)=>j!==i)});
      }
      if (entries.length!==n) continue;
      for (let i=0;i<n;i++) {
        const repaired=entries.slice();
        repaired[i]=empty(i);
        const result=restore({...s,[name]:repaired});
        if (result) return result;
      }
    }
    return null;
  }
  const api={CROPS,ANIMALS,MACHINES,PRICES,ORDERS,SEASONS,FAIRS,NIGHT,LABOR,DAYS,GOAL,recoverHome,
    create,level,order,canPay,landCost,act,tick,restore,net,season,weather,special,fair,customers,
    win,price,planting,batch,ready,full,canMulch};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.PaperFarm=api;
})(typeof window!=='undefined' ? window : globalThis);
