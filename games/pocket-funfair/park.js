'use strict';
// One tick is 100 ms. A visitor is always on a walkable cell, even during a ride.
// Queue order lives on the visitors themselves, so saves have no object references.
const Park = (() => {
  const kinds = ['road','pony','ice','tree','wheel','cup','gift','train','gate'];
  // cost, daily fee, unlock day, base fare, capacity, cycle
  const defs = [
    [5,0,1,0,2,0], [76,12,1,5,2,44], [48,8,1,3,1,19],
    [42,5,1,0,0,0], [138,20,2,7,3,62], [112,18,3,6,2,35],
    [86,14,4,5,1,24], [212,37,5,10,4,54], [0,0,1,0,0,0]
  ].map(([cost,fee,day,fare,seats,time],k)=>({cost,fee,day,fare,seats,time,key:kinds[k]}));
  const days = ['sun','hot','rain','rush','cat','hot','rain','cat','rush','fest'];
  const gate=45, end=600, medals=8, hearts=245;
  const near=Array.from({length:49},(_,i)=>[i-7,i+1,i+7,i-1].filter(n=>n>=0 && n<49 && Math.abs(n%7-i%7)<=1));
  const cell=k=>({k,up:false,price:defs[k].fare,sales:0,served:0,start:0,until:0,paid:0,boost:0});
  function fresh() {
    const s={day:1,money:162,total:0,stars:0,land:0,book:Array(9).fill(0),grid:Array(49).fill(null),best:0,orders:0};
    for(const i of [38,31,30,32,24]) s.grid[i]=cell(0);
    s.grid[gate]=cell(8);
    s.grid[23]=cell(1);s.grid[37]=cell(3);
    return morning(s);
  }
  const weather=d=>days[d<=10?d-1:(d*7+Math.floor(d/4))%10];
  function morning(s) {
    for(const b of s.grid) if(b) Object.assign(b,{paid:0,served:0,sales:0,start:0,until:0,boost:0,guided:0});
    return Object.assign(s,{phase:'plan',tick:0,people:[],scheduled:[],dayStart:s.money,
      income:0,fees:0,bonus:0,happy:0,miss:0,quit:0,traffic:0,bells:2,invite:-1,arrived:0,spent:0,
      weather:weather(s.day),counts:Array(9).fill(0)});
  }
  function unlock(s,i){return i<7?4:i%7===0?1:i%7===6?2:0}
  const locked=(s,i)=>unlock(s,i)&~s.land;
  const plots=s=>[1,2,4].filter(v=>s.land&v).length;
  const landCost=s=>100+70*plots(s);
  function expand(s,i){
    const p=locked(s,i);
    if(!p||!canChange(s))return 'invalid';
    if(s.money<landCost(s))return 'poor';
    pay(s,landCost(s));s.land|=p;
  }
  function pay(s,n){s.money-=n;s.spent+=n}
  const canChange=s=>s.phase==='plan'||s.phase==='open';
  const upgradeCost=b=>b.k===0?24:Math.round(defs[b.k].cost*.8);
  const sellPrice=b=>Math.floor((defs[b.k].cost+(b.up?upgradeCost(b):0)-b.paid)*.65)+b.paid;
  const fee=b=>defs[b.k].fee+(b.up?Math.ceil(defs[b.k].fee*.6)||2:0);
  const seats=b=>defs[b.k].seats+(b.up?(b.k===0?5:1):0);
  const walk=b=>b&&(b.k===0||b.k===8);
  const shop=b=>b&&defs[b.k].fare>0;
  function build(s,i,k){
    if(!canChange(s)||!Number.isInteger(i)||!near[i]||!Number.isInteger(k)||k<0||k>=8||s.grid[i])return 'invalid';
    if(locked(s,i))return 'expand';
    if(defs[k].day>s.day)return 'locked';
    if(defs[k].cost>s.money)return 'poor';
    pay(s,defs[k].cost);
    const b=s.grid[i]=cell(k);
    if(s.phase==='plan')b.paid=defs[k].cost;
  }
  function improve(s,i){
    const b=s.grid[i];
    if(!canChange(s)||!b||b.k===8||b.k===3||b.up)return 'invalid';
    const n=upgradeCost(b);
    if(n>s.money)return 'poor';
    pay(s,n); if(s.phase==='plan')b.paid+=n;
    b.up=true;
  }
  function sell(s,i){
    const b=s.grid[i];
    if(!b||b.k===8||s.phase!=='plan')return 'invalid';
    pay(s,-sellPrice(b));s.grid[i]=null;
    for(const shop of s.grid)if(shop?.sign===i)delete shop.sign;
  }
  function sign(s,i,dest){
    const b=s.grid[i],next=s.grid[dest];
    if(!canChange(s)||!shop(b)||!Number.isInteger(dest))return 'invalid';
    if(b.sign===dest){delete b.sign;return}
    if(!shop(next)||next.k===b.k||!linked(s,i)||!linked(s,dest))return 'invalid';
    b.sign=dest;
  }
  function ring(s,i){
    const b=s.grid[i];
    if(s.phase!=='open'||!s.bells||!shop(b)||b.boost>s.tick||!linked(s,i))return 'invalid';
    b.boost=s.tick+150;s.bells--;
    if(b.until>s.tick)b.until=s.tick+Math.ceil((b.until-s.tick)/2);
  }
  function bill(s){
    return 34+Math.min(10,s.day)*10+plots(s)*10+s.grid.reduce((n,b)=>n+(b?fee(b):0),0);
  }
  function invite(s,type){
    if(s.phase!=='plan'||s.day<3||!Number.isInteger(type)||type<0||type>2)return 'invalid';
    if(s.invite===-1&&s.money<36)return 'poor';
    if(s.invite===-1)pay(s,36);
    if(s.invite===type){s.invite=-1;pay(s,-36)}
    else s.invite=type;
  }
  function headcount(s){
    return 15+(s.invite>=0?6:0)+Math.min(s.day,12)*3+plots(s)*4+({rain:-3,rush:6,fest:10}[s.weather]||0);
  }
  function open(s){
    if(s.phase!=='plan')return;
    s.phase='open';
    const n=headcount(s);
    for(let id=0;id<n;id++){
      const t=1+Math.floor((id/n)*430);
      s.scheduled.push(s.weather==='rush'?1+Math.floor(t/145)*145+Math.floor(t%145*.18):t);
    }
  }
  function order(s){
    const i=(s.day-1)%10;
    return [[2,4,5,6,7,2,1,7,4,6][i],[10,9,11,12,10,26,22,15,20,25][i]];
  }
  const orderMet=s=>s.counts[order(s)[0]]>=order(s)[1];
  function aim(s){
    const d=Math.min(10,s.day);
    return [10,15,17,23,25,31,31,36,40,50][d-1];
  }
  function target(s){return [92,155,190,310,350,408,425,510,575,700][Math.min(s.day,10)-1]}
  const earned=s=>s.happy>=aim(s)||s.income>=target(s);
  function loads(s){
    const a=Array(49).fill(0);
    for(const g of s.people) if(g.mode!=='ride')a[g.pos]++;
    return a;
  }
  // Weighted shortest paths. Queues also occupy the approach. Wider avenues can
  // be preferable to the shortest narrow path during a rush.
  function map(s,from,weight){
    const cost=Array(49).fill(Infinity),prev=[],front=[from];
    cost[from]=0;
    while(front.length){
      const v=front.shift();
      for(const i of near[v]){
        const b=s.grid[i];
        if(!walk(b))continue;
        const c=cost[v]+1+(weight&&i!==gate?Math.max(0,weight[i]+1-seats(b))*1.7:0);
        if(c<cost[i]){cost[i]=c;prev[i]=v;front.push(i)}
      }
    }
    return {cost,prev};
  }
  function linked(s,i,cost=map(s,gate).cost){
    return walk(s.grid[i])?isFinite(cost[i]):near[i].some(j=>isFinite(cost[j]));
  }
  const favorite=[[1,4],[2,5],[7,6]];
  function tolerance(s,g,k){
    return defs[k].fare+(g.id*7+s.day*3)%4-1+(favorite[g.type].includes(k)?2:0)
      +(s.weather==='hot'&&k===2?3:0)+(s.weather==='fest'?1:0);
  }
  function choose(s,g,a){
    const {cost,prev}=map(s,g.pos,a);
    // Read the sign on disembarking, never when recovering from a long queue.
    const from=g.mode==='ride'?s.grid[g.dest]:null;
    let goal=-1,to=gate,best=Infinity,refused=false;
    if(g.done.length<g.limit&&g.patience>0&&s.tick<521){
      s.grid.forEach((b,i)=>{
        if(!shop(b)||g.done.includes(b.k)||g.skip.includes(i))return;
        const k=b.k;
        const p=near[i].reduce((p,j)=>cost[j]<cost[p]?j:p,near[i][0]);
        if(!isFinite(cost[p]))return;
        if(b.price>Math.min(g.cash,tolerance(s,g,k))){refused=true;return}
        const q=s.people.filter(v=>v.dest===i&&v.mode!=='ride').length;
        if(q>=seats(b)*2+1)return;
        const score=cost[p]*.75+(b.price-defs[k].fare)*1.15+q*2/seats(b)
          +Math.max(0,b.until-s.tick)/22-(favorite[g.type].includes(k)?5:0)
          -(s.weather==='hot'&&k===2?7:0)-(b.boost>s.tick?4:0)+((g.id*17+i*7)%11)/6;
        // A sign only redirects willing visitors. Their budget, route,
        // available seats, patience and one-visit-per-kind rule still apply.
        if(i===from?.sign||score<best){best=i===from?.sign?-Infinity:score;goal=i;to=p}
      });
    }
    if(goal===from?.sign)from.guided=(from.guided||0)+1;
    if(goal<0&&refused)s.miss++;
    g.dest=goal;g.mode='walk';g.route=[];g.step=0;
    g.price=goal<0?0:s.grid[goal].price;
    for(let i=to;i!==g.pos;i=prev[i])g.route.unshift(i);
  }
  function spawn(s,a){
    const id=s.arrived++,type=s.invite>=0&&id>=s.scheduled.length-6?s.invite:s.weather==='cat'&&id%2===0?2:(id+s.day-1)%3;
    const g={id,type,pos:gate,step:0,dest:-1,mode:'walk',done:[],skip:[],route:[],price:0,
      patience:s.weather==='hot'?70:98,limit:id%3===0?3:2,cash:11+(id*11+s.day)%13,smile:false,wait:0};
    s.people.push(g);choose(s,g,a);
  }
  function jammed(b,n){return b?.k===0&&n>seats(b)}
  function step(s,emit=()=>{}){
    if(s.phase!=='open')return;
    const a=loads(s);s.tick++;
    while(s.scheduled[s.arrived]===s.tick)spawn(s,a);
    s.grid.forEach((b,i)=>{
      if(!shop(b))return;
      if(b.until===s.tick){
        for(const g of s.people)if(g.mode==='ride'&&g.dest===i)choose(s,g,a);
      }
      if(b.until>s.tick)return;
      const q=s.people.filter(g=>g.mode==='queue'&&g.dest===i).sort((x,y)=>y.wait-x.wait||x.id-y.id);
      if(!q.length)return;
      b.start=s.tick;
      const wet=s.weather==='rain'&&[4,7].includes(b.k);
      b.until=s.tick+Math.ceil(defs[b.k].time*(wet?1.65:1)*(b.boost>s.tick?.5:1)*(b.up?.83:1));
      let sum=0,smiles=0;
      for(const g of q.slice(0,seats(b))){
        g.mode='ride';g.cash-=g.price;sum+=g.price;
        b.served++;s.counts[b.k]++;s.book[b.k]++;g.done.push(b.k);
        if(!g.smile&&(g.done.length>=2||favorite[g.type].includes(b.k)&&g.price<=defs[b.k].fare)){
          g.smile=true;s.happy++;smiles++;
        }
        g.patience=Math.max(45,g.patience);
      }
      s.income+=sum;b.sales+=sum;s.money+=sum;emit(i,sum,smiles);
    });
    s.people=s.people.filter(g=>{
      if(g.mode==='ride')return true;
      const b=s.grid[g.pos],jam=jammed(b,a[g.pos]);
      if(jam)s.traffic++;
      if(g.dest>=0){
        const shade=near[g.pos].some(i=>s.grid[i]?.k===3);
        if(!shade||s.tick%3===0)g.patience-=jam?2:1;
        if(g.patience<=0||g.wait>90){
          s.quit++;g.skip.push(g.dest);g.wait=0;g.patience=g.skip.length===1?54:0;
          choose(s,g,a);
        }
      }
      if(g.mode==='queue'){g.wait++;return true}
      if(!g.route.length){
        if(g.dest<0)return false;
        g.mode='queue';g.wait=0;return true;
      }
      g.step+=jam?.08:.2;
      if(g.step>=.99999){g.pos=g.route.shift();g.step=0}
      return true;
    });
    if(s.tick===end){
      s.orders+=Number(orderMet(s));s.fees=bill(s);s.bonus=(earned(s)?45:0)+(orderMet(s)?60:0);
      s.money+=s.bonus-s.fees;s.total+=s.happy;s.stars+=Number(earned(s));
      s.best=Math.max(s.best,s.happy);s.people=[];
      s.phase=s.money<0?'broke':s.day===10?s.total>=hearts&&s.stars>=medals?'won':'lost':'report';
    }
  }
  function next(s){
    if(s.phase!=='won'&&s.phase!=='report')return;
    s.day++;morning(s);
  }
  return {invite,nextWeather:s=>weather(s.day+1),defs,near,gate,end,medals,hearts,fresh,build,locked,expand,landCost,upgradeCost,sellPrice,improve,
    sell,open,step,linked,map,shop,seats,fee,headcount,bill,order,orderMet,aim,target,earned,loads,jammed,next,ring,sign,favorite};
})();



