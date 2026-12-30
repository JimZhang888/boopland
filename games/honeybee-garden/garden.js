/* Fixed-clock model. Generate the flight ledger once for the forecast,
   then animate the very same trips. Only returning bees deposit nectar. */
const Garden = (() => {
  "use strict";
  const places = [[54,51],[179,42],[306,54],[47,168],[313,171],[56,288],[180,300],[303,285],[180,170]];
  const recipes = [null,null,null,null,[0,1],[1,2],[2,3],[0,3],[0,2],[1,3],[4,6],[5,7],[10,11]];
  const weather = [0,1,0,2,1,2,0,1,2,0,1,0,2,0,1,2,0,1,2,0];
  const dayLength=12, target=75;
  function fresh() {
    return {day:1,beds:[0,1,2,3,0,1,2,3],bees:[{path:[],pollen:false}],press:false,
      wax:0,jars:0,total:0,genes:recipes.map((_,i)=>i<4?2:0),best:0,yearBest:0,yearJars:0,
      win:0,record:0,seals:0};
  }
  const season=s=>Math.floor((s.day-1)/5)%4;
  const sky=s=>weather[(s.day-1+Math.floor((s.day-1)/20)*3)%20];
  const seals=s=>[1,2,4,8].filter(bit=>s.seals&bit).length;
  const count=s=>s.genes.filter(v=>v===2).length;
  const bloom=i=>i%4;
  const supply=s=>s.beds.map(i=>5+Math.floor(i/4)*2+((bloom(i)-season(s)+4)%4===2?-2:bloom(i)===season(s)?4:0)+(sky(s)===1?2:0));
  const price=(s,item)=>item==='press'?s.press?Infinity:7:s.bees.length===1?4:s.bees.length===2?(count(s)>=8?10:Infinity):Infinity;
  function buy(s,item) {
    const cost=price(s,item); if(s.jars<cost)return false;
    s.jars-=cost;
    if(item==='press')s.press=true;
    else s.bees.push({path:[],pollen:false});
    return true;
  }
  function setBed(s,place,kind) {
    if(s.genes[kind]!==2||!Number.isInteger(place)||place<0||place>=8)return false;
    s.beds[place]=kind; return true;
  }
  const rate=s=>s.press?5:6;
  // Choose from seeds that were unlocked at dawn, never reroll on replant.
  function order(s) {
    if(s.day<2)return null;
    const pool=s.genes.flatMap((v,k)=>v===2?[k]:[]);
    const a=(s.day*7+season(s))%pool.length;
    const b=(a+1+Math.floor(s.day/3)%(pool.length-1))%pool.length;
    return [pool[a],pool[b]];
  }
  function plan(s) {
    const skyId=sky(s),stock=supply(s),genes=s.genes.slice(),trips=[],events=[],honey=s.bees.map(()=>0);
    for(const [id,bee] of s.bees.entries()){
      const routes=[bee,bee.second].filter(r=>r?.path.length);
      if(!routes.length)continue;
      const speed=(id===2?226:177)*(skyId===1&&id!==2?.74:skyId===2?1.14:1);
      // Changing task requires a return to the hive. Never carry a pollen
      // pair across that boundary, or start a route that cannot finish.
      const cycles=routes.map(route=>{
        const legs=[];let t=0,from=8;
        for(const to of [...route.path,8]){
          const p=places[from],q=places[to],d=Math.hypot(q[0]-p[0],q[1]-p[1])/speed;
          legs.push({from,to,t,d});t+=d+(to===8?.23:.27);from=to;
        }
        return {legs,t,second:route===bee.second};
      });
      let base=id*.1,lap=0;
      while(base<dayLength){
        const {legs,t,second}=cycles[lap++%cycles.length];
        if(base+t-.23>dayLength)break;
        for(const leg of legs){
          const flight={...leg,id,t:base+leg.t,second};trips.push(flight);
          events.push({id,to:leg.to,t:flight.t+leg.d,prev:leg.from,second});
        }
        base+=t;
      }
    }
    events.sort((a,b)=>a.t-b.t||a.id-b.id);
    const bags=honey.slice();let nectar=0;
    for(const e of events) {
      const {id,to,prev}=e;
      if(to===8) {
        e.deposit=bags[id];nectar+=e.deposit;honey[id]+=e.deposit;bags[id]=0;
        continue;
      }
      const pollen=(e.second?s.bees[id].second:s.bees[id]).pollen;
      e.take=Math.min(stock[to],pollen?1:id===2?4:3);
      stock[to]-=e.take;bags[id]+=e.take;
      // Even a drained blossom carries pollen. Only consecutive stops count.
      if(prev!==8){
        const a=s.beds[prev],b=s.beds[to];
        const type=recipes.findIndex(pair=>pair&&pair[0]===Math.min(a,b)&&pair[1]===Math.max(a,b));
        if(type>=4&&genes[type]<2){
          genes[type]=Math.min(2,genes[type]+(pollen?2:1));
          e.gene=type;e.level=genes[type];
        }
      }
    }
    const pair=order(s);
    const bonus=pair&&events.some(e=>e.to!==8&&e.prev!==8&&s.beds[e.prev]===pair[0]&&s.beds[e.to]===pair[1])?1:0;
    const jars=Math.floor((s.wax+nectar)/rate(s))+bonus;
    const unlocked=genes.flatMap((v,i)=>v===2&&s.genes[i]<2?[i]:[]);
    // A season can be earned by following an order or working three beds in bloom.
    const seasonal=new Set(events.filter(e=>e.take>0&&bloom(s.beds[e.to])===season(s)).map(e=>e.to));
    const seal=bonus||seasonal.size>=3 ? 1<<season(s) : 0;
    return {seal,day:s.day,trips,events,stock,genes,honey,nectar,jars,unlocked,pair,bonus,rest:(s.wax+nectar)%rate(s),end:events.at(-1)?.t||0};
  }
  function settle(s,p) {
    if(s.day!==p.day||!p.end)return false;
    s.genes=p.genes.slice();s.wax=p.rest;s.jars+=p.jars;s.total+=p.jars;s.yearJars+=p.jars;
    s.best=Math.max(s.best,p.jars);
    s.seals|=p.seal;
    if(!s.win&&((s.total>=target&&seals(s)>=3)||count(s)===recipes.length))s.win=s.day;
    p.yearEnd=s.day%20===0;
    if(p.yearEnd){p.yearTotal=s.yearJars; s.yearBest=Math.max(s.yearBest,s.yearJars);s.yearJars=0;}
    s.day++;return true;
  }
  function load(data) {
    try {
      const s=JSON.parse(data);
      const ok=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
      if(!s||typeof s!=='object'||Array.isArray(s))return fresh();
      const backup=fresh();
      for(const k of ['best','win','yearBest','yearJars','record']){
        if(!ok(s[k],1e9))s[k]=0;
        if(k==='best'||k==='yearBest'||k==='record')backup[k]=s[k];
      }
      if(!['day','wax','jars','total'].every(k=>ok(s[k],1e9))||!s.day||s.wax>5||typeof s.press!=='boolean'||
        !Array.isArray(s.genes)||s.genes.length!==13||!s.genes.every((g,i)=>ok(g,2)&&(i>=4||g===2))||
        !Array.isArray(s.beds)||s.beds.length!==8||!s.beds.every(b=>ok(b,12)&&s.genes[b]===2))return backup;
      if(!Array.isArray(s.bees)||!ok(s.bees.length,3)||!s.bees.length){
        // Jars are spent only on the press (7) and the two hives (4, then 10).
        const spent=s.total-s.jars-(s.press?7:0);
        s.bees=Array(spent===14?3:spent===4?2:1).fill(null);
      }
      // A route is a daily draft. Keep the garden and the purchased bees.
      const valid=b=>b&&typeof b.pollen==='boolean'&&Array.isArray(b.path)&&b.path.length<=4&&
        b.path.every(i=>ok(i,7))&&new Set(b.path).size===b.path.length;
      s.bees=s.bees.map(b=>{
        const bee=valid(b)?{path:b.path,pollen:b.pollen}:{path:[],pollen:false};
        if(valid(b?.second))bee.second={path:b.second.path,pollen:b.second.pollen};
        return bee;
      });
      if(!ok(s.seals,15))s.seals=0;
      return s;
    }catch{return fresh();}
  }
  return {fresh,season,seals,sky,bloom,count,supply,buy,price,rate,plan,settle,load,setBed,places,recipes,dayLength,target,order};
})();
if(typeof module!=='undefined')module.exports=Garden;

