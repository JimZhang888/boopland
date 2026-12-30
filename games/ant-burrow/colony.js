/* Positions are node indices. A worker belongs to one edge until it reaches a junction. */
const Colony = (() => {
  'use strict';
  const queen = 7, dayLength = 24, dig = 4, rooms = ['silo','nest','farm'];
  const fee = {silo:10,nest:12,farm:14};
  const maps = [
    {rock:[11,13,18],water:[9,15],amber:[16,19],sky:[0,1,0,2,1,0,3],bonus:0},
    {rock:[1,8,10,12,17],water:[5,18],amber:[15,19],sky:[0,1,1,2,3,1,3],bonus:10},
    {rock:[1,3,8,11,13],water:[10,19],amber:[15,18],sky:[0,2,3,0,2,3],bonus:16}
  ];
  const surface = [20,21,22], mouths = [0,2,4], yieldPerTrip = [3,3,5];
  function neighbors(n) {
    if (n>=20) return [mouths[n-20]];
    const adj = [];
    if (n>4) adj.push(n-5);
    if (n%5) adj.push(n-1);
    if (n%5<4) adj.push(n+1);
    if (n<15) adj.push(n+5);
    if (mouths.includes(n)) adj.push(20+mouths.indexOf(n));
    return adj;
  }
  function worker(i) {
    return {at:queen, to:null, p:0, dest:null, load:0, from:null, wait:i*.34, care:false};
  }
  function start(level=0) {
    return {version:1,level,time:0,food:26,hunger:0,brood:0,nurses:1,
      ants:[worker(0),
        {...worker(0),at:21,to:2,p:.42,load:3,from:21,dest:queen},
        {...worker(0),to:2,p:.55,dest:21},
        {...worker(0),at:6,to:queen,p:.43,dest:21}], tiles:Array.from({length:20},(_,i)=>
        i===queen?'queen':[2,6].includes(i)?'empty':maps[level].rock.includes(i)?'rock':'soil'),
      stock:Array.from({length:23},(_,i)=>i<20?0:[6,6,5][i-20]),
      scent:null,boost:0,used:false,stage:0,perk:null,track:0,
      relics:[0,0],haul:0,dug:0,result:null,started:false};
  }
  function day(s){return Math.min(maps[s.level].sky.length-1,Math.floor(s.time/dayLength))}
  function weather(s){return maps[s.level].sky[day(s)]}
  function count(s,id){return s.tiles.filter(r=>r===id).length}
  function storage(s){return 46+count(s,'silo')*45}
  function limit(s){return 7+count(s,'nest')*5}
  function family(s){return s.perk==='twins'?4:6}
  function revealed(s,i){return i>=20?revealed(s,mouths[i-20]):s.tiles[i]!=='rock'&&s.tiles[i]!=='soil'}
  function sources(s){return surface.concat(s.tiles.flatMap((r,i)=>r==='farm'?[i]:[])).filter(i=>revealed(s,i))}
  function targets(s){
    const b=maps[s.level].bonus;
    return [[11,81+Math.floor(b/2)],[15+Math.floor(b/7),40+Math.floor(b/3)],[8,118+b]];
  }
  function bonus(s){return s.relics.filter(v=>v===4).length}
  function carry(s,i){return i<20?3:yieldPerTrip[i-20]+(s.perk==='jaw'?1:0)}
  function blocked(s,i){return i>=20&&(weather(s)===3||weather(s)===2&&i===21)}
  function growth(s,i){
    return (weather(s)===1?1.8:1)*(maps[s.level].water.includes(i)?2:1)*(s.perk==='garden'?2:1)/9;
  }
  function eat(s){return (.1+.061*s.ants.length)*(weather(s)===3?1.4:1)}
  function available(s,n){return neighbors(n).filter(i=>revealed(s,i))}
  // When digging, breadth-first search from all open spaces minimizes food spent.
  function frontier(s,dest) {
    if (dest>=20) dest=mouths[dest-20];
    const queue=[],seen=new Set();
    s.tiles.forEach((r,i)=>{if(revealed(s,i)){queue.push([i]);seen.add(i)}});
    for(const route of queue){
      const n=route.at(-1);
      if(n===dest) return route;
      for(const v of neighbors(n)) if(v<20 && s.tiles[v]!=='rock' && !seen.has(v)){
        queue.push(route.concat(v));seen.add(v);
      }
    }
    return [];
  }
  function money(s,amount){return Math.floor(s.food)>=amount}
  function excavate(s,n) {
    const route=frontier(s,n), price=(route.length-1)*dig;
    if(!price || price<0 || !money(s,price))return false;
    s.food-=price;
    for (const i of route.slice(1)){
      s.tiles[i]='empty';s.dug++;
      if (maps[s.level].amber.includes(i))s.tiles[i]='amber';
    }
    s.started=true;
    return true;
  }
  function allowed(s,i,id){
    const old=s.tiles[i];
    return (old==='empty'||rooms.includes(old))&&rooms.includes(id)&&old!==id&&
      money(s,fee[id])&&(old!=='nest'||s.ants.length<=limit(s)-5)&&
      (old!=='silo'||s.food-fee[id]<=storage(s)-45);
  }
  function build(s,i,id){
    if(!allowed(s,i,id))return false;
    if(s.scent===i)s.scent=null;
    s.stock[i]=0;
    s.food-=fee[id];s.tiles[i]=id;
    if(id==='farm')s.stock[i]=3;
    s.started=true;
    return true;
  }
  function mark(s,i){
    if(!sources(s).includes(i)||blocked(s,i))return;
    s.scent=s.scent===i?null:i;
    if(s.scent!==null && !s.used){s.boost=8;s.used=true}
    s.started=true;
  }
  // One routing table per topology, shared by all ants. Empty and loaded legs
  // are planned separately so a newly built store can intercept a shipment.
  let cached;
  function routing(s){
    const key=s.tiles.join(',');
    if(cached?.key===key)return cached;
    const dist=[],next=[],stores=[queen],nurseries=[];
    for(let n=0;n<23;n++){
      if(!revealed(s,n))continue;
      if(s.tiles[n]==='silo')stores.push(n);
      if(s.tiles[n]==='nest')nurseries.push(n);
      const q=[n],d=dist[n]=[],f=next[n]=[];d[n]=0;
      for (const v of q)for(const j of available(s,v)){
        if(d[j]!=null)continue;
        d[j]=d[v]+1; f[j]=v===n?j:f[v]; q.push(j);
      }
    }
    const closest=(i,nodes)=>nodes.reduce((a,b)=>dist[i][a]<=dist[i][b]?a:b);
    const depot=dist.map((_,i)=>closest(i,stores));
    cached={key,dist,next,depot,sources:sources(s),nursery:nurseries.length?closest(queen,nurseries):queen};
    return cached;
  }
  function pick(s,a,r) {
    let best=0,id=null;
    const scouts=s.ants.filter(b=>b.load===-1||s.tiles[b.dest]==='amber'&&!b.load);
    if(scouts.length<(s.porters??2)){
      const dest=maps[s.level].amber.find((i,j)=>s.tiles[i]==='amber'&&
        s.relics[j]+scouts.filter(b=>b.dest===i||b.from===i).length<4);
      if(dest!=null)return dest;
    }
    for(const i of r.sources) {
      if(blocked(s,i)||s.stock[i]<1)continue;
      const busy=s.ants.filter(b=>b!==a&&b.dest===i&&!b.load&&!b.care).length;
      if(busy>=Math.floor(s.stock[i]))continue;
      const cost=r.dist[a.at][i]+r.dist[i][r.depot[i]]+1+(weather(s)===1&&i>=20?2:0);
      const value=carry(s,i)/(cost+busy*.7)*(s.scent===i?10:1);
      if(value>best){id=i;best=value}
    }
    return id;
  }
  function advance(s,a,k,dt,r,emit){
    if (a.wait>0){a.wait-=dt;return}
    if (a.to!=null){
      const rain=weather(s)===1&&(a.to>=20||a.at>=20);
      a.p+=dt*1.12*(rain ? .46 : 1)*(s.boost>0?1.65:1)*(1+.09*bonus(s));
      if(a.p<1)return;
      a.at=a.to;a.to=null;a.p=0;
    }
    if(a.load===-1){
      if(a.at===queen){
        const j=maps[s.level].amber.indexOf(a.from);
        if(++s.relics[j]===4){
          s.tiles[a.from]='empty';
          const bonusFood=Math.min(12,storage(s)-s.food);
          s.food+=bonusFood;
          if(bonusFood>=1)emit(queen,'+'+Math.round(bonusFood));
        }
        a.load=0;a.dest=null;a.from=null;a.wait=.4;
      }else a.to=r.next[a.at][queen];
      return;
    }
    if(!a.load&&s.tiles[a.dest]==='amber'){
      if(a.at===a.dest){a.from=a.at;a.load=-1;a.dest=queen;a.wait=.45}
      else a.to=r.next[a.at][a.dest];
      return;
    }
    if(a.load && a.at===r.depot[a.at]){
      const amount=Math.min(storage(s)-s.food,a.load);
      if(amount<.05)return;
      s.food+=amount;s.haul+=amount;
      if(amount>=.95)emit(a.at,'+'+Math.round(amount));
      a.load=0;a.dest=null;a.from=null;a.wait=.36;return;
    }
    a.care=!a.load&&k<s.nurses&&s.ants.length<limit(s);
    if(a.care){
      a.dest=r.nursery;
      if(a.at===a.dest){
        s.brood=Math.min(1,s.brood+dt*(1+count(s,'nest')*.15)/11);
        return;
      }
    }else if(a.load){
      a.dest=r.depot[a.at];
    }else{
      const canPick=r.sources.includes(a.at)&&s.stock[a.at]>=1&&!blocked(s,a.at);
      if(a.dest===a.at&&canPick){
        s.stock[a.at]--;a.load=carry(s,a.at);a.from=a.at;
        a.dest=r.depot[a.at];a.wait=.38;return;
      }
      const full=s.food>storage(s)-1;
      if(full || !r.sources.includes(a.dest)||blocked(s,a.dest)||s.stock[a.dest]<1){
        a.dest=pick(s,a,r);if(full&&s.tiles[a.dest]!=='amber')a.dest=null;
      }
      if(a.dest===null){
        if(a.at===queen){a.wait=.35;return}
        a.dest=queen;
      }
    }
    if(a.at!==a.dest)a.to=r.next[a.at][a.dest];
  }
  function goal(s) {
    if(s.stage===0&&rooms.some(id=>s.tiles.includes(id))){
      s.stage=1;
      s.food=Math.min(storage(s),s.food+6);
      return 'built';
    }
    if(s.stage===1&&sources(s).length>=2&&s.ants.length>=7){s.stage=2;return 'perk'}
    if(s.stage===2&&s.perk&&bonus(s)>=(s.level?2:1)){
      const wins=targets(s).map(([n,f])=>s.ants.length>=n&&money(s,f));
      if(wins.some(Boolean)){
        s.track=wins[s.track]?s.track:wins.indexOf(true);
        s.result='win';return 'win';
      }
    }
  }
  function tick(s,dt,emit=()=>{}){
    if(!s.started||s.result||s.stage===2&&!s.perk)return;
    const oldDay=day(s);
    s.time=Math.min(s.time+dt,maps[s.level].sky.length*dayLength);
    if(oldDay!==day(s)){
      s.used=false;s.scent=null;
      for(const i of surface)s.stock[i]=Math.min(11,s.stock[i]+(i===22?3:4));
    }
    const r=routing(s);
    for(const i of r.sources)if(i<20)s.stock[i]=Math.min(5,s.stock[i]+dt*growth(s,i));
    s.food=Math.max(0,s.food-dt*eat(s));
    s.hunger=s.food>0?0:s.hunger+dt;
    s.boost=Math.max(0,s.boost-dt);
    s.ants.forEach((a,i)=>advance(s,a,i,dt,r,emit));
    if(s.brood>=1&&s.nurses&&money(s,family(s)+2)&&s.ants.length<limit(s)){
      s.food-=family(s);s.brood=0;
      s.ants.push(worker(0));emit(r.nursery,'+1',true);
    }
    const hit=goal(s);
    if(s.hunger>=10)s.result='starve';
    if(!s.result && s.time>=maps[s.level].sky.length*dayLength)s.result='winter';
    return s.result||hit||(oldDay!==day(s)?'day':null);
  }
  function valid(s){
    if(s?.version!==1||![0,1,2].includes(s.level)||!Array.isArray(s.tiles)||s.tiles.length!==20)return false;
    const range=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
    const int=(x,min,max)=>Number.isInteger(x)&&range(x,min,max);
    if(s.porters!==undefined&&!int(s.porters,0,4))return false;
    const m=maps[s.level];
    if(s.tiles.some((v,i)=>i===queen?v!=='queen':m.rock.includes(i)?v!=='rock':
       ![...rooms,'empty','soil','amber'].includes(v))||!Array.isArray(s.ants)||!int(s.ants.length,4,limit(s))||
       !int(s.nurses,0,s.ants.length)||!int(s.stage,0,2)||!int(s.track,0,2)||!int(s.dug,0,20)||
       !range(s.food,0,storage(s))||!range(s.time,0,dayLength*m.sky.length+1)||!range(s.boost,0,8)||
       !Array.isArray(s.relics)||s.relics.length!==2||!s.relics.every(v=>int(v,0,4))||!range(s.haul,0,10000)||!range(s.brood,0,1)||!range(s.hunger,0,11)||
       ![null,'jaw','garden','twins'].includes(s.perk)||![null,'starve','winter','win'].includes(s.result)||
       typeof s.started!=='boolean'||typeof s.used!=='boolean'||!Array.isArray(s.stock)||s.stock.length!==23||
       !s.stock.every(x=>range(x,0,11)))return false;
    if(s.tiles.some((v,i)=>v==='amber'&&!m.amber.includes(i))||
      m.amber.some((i,j)=>s.tiles[i]==='soil'?s.relics[j]!==0:
        s.tiles[i]==='amber'?s.relics[j]>=4:s.relics[j]!==4)||
      (s.stage!==2&&s.perk!==null)||s.tiles[2]==='soil'||s.tiles[6]==='soil')return false;
    const connected=new Set([queen]);
    for(const i of connected)available(s,i).forEach(j=>connected.add(j));
    const node=i=>i===null||connected.has(i);
    return s.tiles.every((_,i)=>!revealed(s,i)||connected.has(i))&&node(s.scent)&&
      s.ants.every(a=>a&&connected.has(a.at)&&node(a.dest)&&node(a.from)&&node(a.to)&&
        (a.to===null||neighbors(a.at).includes(a.to))&&range(a.p,0,1)&&int(a.load,-1,7)&&(a.load!==-1||m.amber.includes(a.from))&&
        range(a.wait,-1,3)&&typeof a.care==='boolean');
  }
  return {start,tick,valid,queen,rooms,fee,dayLength,day,weather,count,limit,storage,targets,
    maps,revealed,sources,frontier,excavate,allowed,build,mark,mouths,neighbors,blocked,growth,
    dig,goal,family,carry,eat,bonus,routing};
})();


