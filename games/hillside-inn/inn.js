/* Indices follow the façade. The classic itinerary and tariffs are immutable. */
const HillsideInn = (() => {
  'use strict';
  const rooms = [201,202,203,101,102,103];
  const guest = (id,nights,rate,wishes,friend=null) => ({id,nights,rate,wishes,friend});
  const arrivals = [
    [guest('sora',2,40,['sun']), guest('iris',2,30,['quiet']),
     guest('reed',1,30,['pair'],'robin'), guest('robin',1,30,['pair'],'reed')],
    [guest('tao',2,50,['sun']), guest('yuki',1,40,['sun']), guest('lina',1,30,['sun']),
     guest('noa',2,30,['quiet','pair'],'mio'), guest('mio',2,30,['pair'],'noa')],
    [guest('zhi',1,50,['sun']), guest('lan',1,40,['sun']), guest('yun',1,30,['sun']),
     guest('jo',1,40,['quiet','pair'],'kit'), guest('kit',1,30,['quiet','pair'],'jo')]
  ];
  const guests = Object.fromEntries(arrivals.flat().map(g => [g.id,g]));
  const modes = {classic:3, season:21, sprint:7, free:Infinity};
  const prices = {skylight:105, felt:80, stove:115};
  const contracts = {sun:12, quiet:10, pair:12};
  const calendars = [
    ['clear','rain','fair','clear','rain','clear','lantern'],
    ['rain','snow','clear','rain','fair','snow','fair'],
    ['snow','rain','fair','snow','rain','clear','lantern']
  ];
  const roomNumber = i => rooms[i];
  const east = i => i%3 === 2;
  const week = day => Math.floor(day/7);
  const classic = s => s.mode === 'classic';
  const event = (s,d=s.day) => classic(s) ? 'plain' :
    calendars[(week(d)+(s.mode==='sprint'?2:0))%3][d%7];
  const rent = (s,d=s.day) => classic(s) ? 0 : s.mode==='sprint'? 1480 : [1320,1640,1860][Math.min(week(d),2)];
  const adjacent = (a,b) => rooms[a]!==undefined && rooms[b]!==undefined &&
    Math.floor(a/3)===Math.floor(b/3) && Math.abs(a-b)===1;

  // The three groups are disjoint. No guest can arrive during a two-night stay.
  // At a week boundary everyone has checked out. New travel partners may
  // want neighbouring doors while remembering rooms on different floors.
  const trips=[
    [['reed','robin'],['noa','mio'],['jo','kit']],
    [['kit','reed'],['jo','robin'],['noa','mio']],
    [['reed','mio'],['noa','kit'],['jo','robin']]
  ];
  function bookings(s,d=s.day) {
    if(d>=modes[s.mode]) return [];
    if(classic(s)) return arrivals[d];
    const round=Math.floor(d/3), w=week(d), weather=event(s,d);
    const pair=trips[w%trips.length][d%3];
    const group=arrivals[d%3].filter(g=>!g.friend).concat(pair.map((id,i)=>({...guests[id],friend:pair[1-i]})));
    return group.map((g,i)=>{
      const duo=!!g.friend;
      const long=d+1<modes[s.mode] && d%7!==6 &&
        (duo ? [1,4].includes(d%7) : i===(round%2) || (d===0 && i===1));
      const wishes=g.wishes.slice();
      if(!duo && i===2 && (round+d)%2===0) wishes[0]='quiet';
      if(!duo && (w>=1 || s.mode==='sprint' || round>0) && (i+round)%3!==2)
        wishes.push((d+i+w)%2?'up':'down');
      if(duo && (weather==='fair' || w>=2) && wishes.length===1 && i===group.length-1)
        wishes.unshift('sun');
      return guest(g.id,long?2:1,g.rate,wishes,g.friend);
    });
  }
  function create(mode='classic') {
    if(!Object.hasOwn(modes,mode)) throw Error('mode');
    return {mode,day:0,phase:'desk',beds:Array(6).fill(null),book:[],cash:mode==='classic'?0:180,
      rep:0,relations:{},fittings:Array(6).fill(null),order:null,contract:'sun',result:null};
  }
  const locate = (s,id) => s.beds.findIndex(stay=>stay?.id===id);
  function place(s,id,i) {
    if(s.phase!=='desk' || !Number.isInteger(i) || !rooms[i] || !bookings(s).some(g=>g.id===id)) return false;
    const other=s.beds[i], from=locate(s,id);
    if(other && other.since!==s.day) return false;
    if(from===i) return true;
    if(from!==-1) s.beds[from]=other;
    s.beds[i]={id,since:s.day};
    return true;
  }
  function pairedRooms(s,id,i,j){
    const partner=bookings(s).find(g=>g.id===id)?.friend;
    if(!partner||!adjacent(i,j)||s.phase!=='desk')return null;
    // Evaluate both keys together, freeing the pair's own rooms first.
    // The manager must explicitly move any other occupants.
    const plan={...s,beds:s.beds.slice()};
    for(const key of [id,partner])if(locate(plan,key)>=0&&!remove(plan,key))return null;
    if(plan.beds[i]||plan.beds[j]||!place(plan,id,i)||!place(plan,partner,j))return null;
    return plan;
  }
  function remove(s,id) {
    const i=locate(s,id);
    if(i<0 || s.phase!=='desk' || s.beds[i].since!==s.day) return false;
    s.beds[i]=null;
    return true;
  }
  const current = (s,stay)=> bookings(s,stay.since).find(g=>g.id===stay.id);
  const remaining = (s,stay)=>stay.since+current(s,stay).nights-s.day;
  const pending = s=>bookings(s).filter(g=>locate(s,g.id)<0);
  const regulars = s=>Object.values(s.relations).filter(r=>r.visits>=2).length;
  function sign(s,key) {
    if(classic(s) || s.phase!=='desk' || s.day%7 || !Object.hasOwn(contracts,key)) return false;
    s.contract=key;
    return true;
  }
  function fit(s,i,key) {
    if(classic(s) || s.phase!=='desk') return false;
    if(key===null) {
      if(!s.order) return false;
      s.fittings[s.order.i]=s.order.old;
      s.order=null;
      return true;
    }
    if(!Number.isInteger(i) || !rooms[i] || !Object.hasOwn(prices,key) || s.cash<prices[key] ||
       (east(i) && key==='skylight') || s.order || s.fittings[i]===key) return false;
    s.order={i,key,old:s.fittings[i]};
    s.fittings[i]=key;
    return true;
  }
  const cost = s=>s.order?prices[s.order.key]:0;
  function features(s,i) {
    const type=s.fittings[i];
    const noisy=event(s)==='rain' && i<3;
    return {sun:east(i)||type==='skylight',quiet:type==='felt'||(!east(i)&&!noisy),
      up:i<3,down:i>=3};
  }
  function assessment(s,i,g=current(s,s.beds[i])) {
    const room=features(s,i);
    return g.wishes.map(wish=>{
      if(wish==='pair') {
        const partner=locate(s,g.friend), ok=adjacent(i,partner);
        const reason=ok?'nextDoor':partner<0?'absent':Math.floor(i/3)!==Math.floor(partner/3)?'otherFloor':'gap';
        return {wish,ok,reason,friend:g.friend};
      }
      const ok=room[wish];
      let reason=wish;
      if(wish==='sun') reason=ok?(east(i)?'eastWindow':'skylight'):'noEast';
      if(wish==='quiet') reason=ok?(s.fittings[i]==='felt'?'felt':'farStairs'):east(i)?'nearStairs':'rainNoise';
      return {wish,ok,reason};
    });
  }
  function charge(s,i) {
    const stay=s.beds[i], g=current(s,stay), details=assessment(s,i,g);
    const praise=Number(details.every(d=>d.ok));
    const tips={}, weather=event(s), rel=s.relations[g.id];
    if(!classic(s)) {
      if(['snow','rain'].includes(weather) && s.fittings[i]==='stove') tips.stove=25;
      else if(weather==='snow' && i>=3) tips.cold=-10;
      if(praise) {
        if(weather==='clear' && g.wishes.includes('sun')) tips.clear=10;
        if(weather==='fair' && g.friend) tips.fair=20;
        if(rel?.visits && stay.since===s.day) {
          if(rel.home===i) tips.home=15;
          if(rel.visits>=2) tips.regular=10;
          if(weather==='lantern') tips.lantern=20;
        }
      }
    }
    const fee=g.rate+details.filter(d=>d.ok).length*10+Object.values(tips).reduce((a,b)=>a+b,0);
    return {id:g.id,room:rooms[i],details,fee,praise,tips};
  }
  const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
  function preview(s) {
    const entries=s.beds.flatMap((stay,i)=>stay?[charge(s,i)]:[]);
    const declined=pending(s).map(g=>({id:g.id,reason:entries.length===6?'full':'unplaced'}));
    const fee=sum(entries,'fee'), praise=sum(entries,'praise'), cleaning=classic(s)?0:entries.length*8;
    const hits=entries.filter(e=>e.praise && e.details.some(d=>d.wish===s.contract)).length;
    const prior=s.book.slice(week(s.day)*7,s.day);
    const count=sum(prior,'hits')+hits;
    const bill=s.day%7===6?rent(s):0;
    const award=bill && count>=contracts[s.contract]?180:0;
    const net=fee-cleaning-cost(s)+award-bill;
    return {entries,declined,fee,praise,hits,count,contract:s.contract,cleaning,order:s.order,
      build:cost(s),bill,award,net,balance:s.cash+net};
  }
  function settle(s) {
    if(s.phase!=='desk') return false;
    const line=preview(s);
    for(const e of line.entries) {
      const i=rooms.indexOf(e.room);
      if(classic(s) || !e.praise || s.beds[i].since!==s.day) continue;
      const r=s.relations[e.id]??={visits:0,home:i};
      e.stamp=++r.visits;
    }
    s.cash=line.balance;
    s.rep+=line.praise;
    s.book.push(line);
    s.phase='receipt';
    return true;
  }
  function targets(s) {
    return s.mode==='season'?[1450,97,12]:s.mode==='sprint'?[440,33,8]:null;
  }
  function outcome(s) {
    if(s.mode==='free') return null;
    if(s.day%7===6 && s.cash<0) return 'debt';
    if(s.day+1<modes[s.mode]) return null;
    const goal=targets(s);
    return !goal || [s.cash,s.rep,regulars(s)].every((v,i)=>v>=goal[i])?'won':'missed';
  }
  function advance(s) {
    if(s.phase!=='receipt') return false;
    s.result=outcome(s);
    if(s.result) {s.phase='done';return true;}
    s.day++;
    s.beds=s.beds.map(stay=>stay && remaining(s,stay)>0?stay:null);
    s.order=null;
    if(s.day%7===0) s.contract='sun';
    s.phase='desk';
    return true;
  }
  function finish(s) {
    if(s.mode!=='free'||s.phase!=='receipt') return false;
    s.result='closed';
    s.phase='done';
    return true;
  }

  // Saves contain decisions only. Replay also accepts the original three-night state.
  function record(entries,contract,order) {
    const map=Array(6).fill(null);
    for(const entry of entries) {
      const i=rooms.indexOf(entry.room);
      if(i<0 || map[i] || !Object.hasOwn(guests,entry.id)) throw Error('entry');
      map[i]=entry.id;
    }
    return [map,contract,order?[order.i,order.key]:null];
  }
  function pack(s) {
    const days=s.book.map(l=>record(l.entries,l.contract,l.order));
    if(s.phase==='desk') days.push([s.beds.map(b=>b?.id??null),s.contract,s.order?[s.order.i,s.order.key]:null]);
    return {v:2,mode:s.mode,phase:s.phase,days};
  }
  function restore(raw) {
    try {
      if(!raw.v && Array.isArray(raw.book) && Array.isArray(raw.beds) && raw.day>=0 && raw.day<3) {
        const days=raw.book.map(l=>record(l.entries,'sun',null));
        if(raw.phase==='desk') days.push([raw.beds.map(b=>b?.id??null),'sun',null]);
        if(days.length!==raw.day+1) return null;
        raw={v:2,mode:'classic',phase:raw.phase,days};
      }
      const {mode,phase,days}=raw;
      if(raw.v!==2 || !['desk','receipt','done'].includes(phase) || !Array.isArray(days) ||
          !days.length || days.length>modes[mode]) return null;
      const s=create(mode);
      for(let d=0;d<days.length;d++) {
        if(s.phase!=='desk' || !Array.isArray(days[d])) return null;
        const [map,key,order]=days[d];
        if(!Array.isArray(map) || map.length!==6 || (s.contract!==key && !sign(s,key))) return null;
        if(order!==null && (!Array.isArray(order)||!fit(s,...order))) return null;
        for(let i=0;i<6;i++) {
          if(s.beds[i]) {if(map[i]!==s.beds[i].id) return null;}
          else if(map[i]!==null && (locate(s,map[i])>=0 || !place(s,map[i],i))) return null;
        }
        const last=d===days.length-1;
        if(!last || phase!=='desk') settle(s);
        if(!last || phase==='done') {
          if(last && mode==='free') finish(s);
          else advance(s);
        }
      }
      return s.phase===phase?s:null;
    } catch {return null;}
  }
  return {rooms,arrivals,guests,roomNumber,east,adjacent,create,locate,place,pairedRooms,remove,remaining,pending,
    assessment,settle,advance,modes,prices,contracts,week,classic,event,rent,bookings,current,regulars,
    sign,fit,cost,features,charge,sum,preview,targets,outcome,finish,pack,restore};
})();
if(typeof module!=='undefined' && module.exports) module.exports=HillsideInn;
