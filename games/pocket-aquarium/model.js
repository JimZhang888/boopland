/* Each opening is quoted once. A save mid-visit never pays twice. */
const Reef = (() => {
  'use strict';
  const kinds = [
    // name, price, min/max temperature, nesting site, gallery
    ['clown',32,23,27,1,0], ['tang',45,24,27,0,0], ['sun',64,25,28,1,0],
    ['puff',78,21,24,2,1], ['veil',90,26,29,0,1], ['moon',112,21,25,2,2]
  ].map(([name,cost,lo,hi,nest,stage])=>({name,cost,lo,hi,nest,stage}));
  const decor=['weed','coral','ship'], prices=[26,44,68], stages=['tank','tunnel','hall'];
  const cap=[6,11,18], slots=[4,7,10], projects=[[0,0,1],[255,55,3],[620,215,7]];
  const goal=600, duration=12;
  function fresh(){
    return {v:1,day:1,limit:16,stage:0,cash:140,visits:0,water:92,food:38,temp:25,
      fish:[0,0,1],seen:[0,1],sites:[{type:0,x:.19,y:.66},{type:1,x:.82,y:.72}],
      nest:0,eggs:0,price:4,speed:1,phase:'prep',time:0,warning:0,win:0,
      spent:0,sales:0,aid:false,report:null,log:[]};
  }
  const count=(s,i)=>s.fish.filter(f=>f%6===i).length;
  const has=(s,i)=>s.sites.some(a=>a.type===i);
  const zone=(s,x)=>s.temp+(!s.zones?0:x<1/3?-2:x>2/3?2:0);
  function home(s,i){
    if(!s.zones)return;
    const k=kinds[i],mid=(k.lo+k.hi)/2;
    let best,delta=Infinity;
    for(const a of s.sites){
      if(a.type!==k.nest)continue;
      const d=Math.abs(zone(s,a.x)-mid);
      if(d<delta){best=a;delta=d}
    }
    return best;
  }
  const localTemp=(s,i)=>zone(s,home(s,i)?.x??.5);
  function fit(s,i){
    const k=kinds[i];
    const temp=localTemp(s,i);
    if(temp<k.lo||temp>k.hi)return 'climate';
    if(i===1&&count(s,1)<2&&!has(s,0))return 'lonely';
    if((i===3||i===4)&&count(s,7-i)&&!has(s,2))return 'rival';
    return '';
  }
  function breed(s,i=s.nest){
    if(count(s,i)<2)return 'pair';
    if(s.fish.length>=cap[s.stage])return 'full';
    if(!has(s,kinds[i].nest))return 'habitat';
    if(fit(s,i))return fit(s,i);
    if(s.water<70||s.food<65)return 'care';
    return '';
  }
  const types=s=>new Set(s.fish.map(f=>f%6)).size;
  const stars=s=>new Set(s.seen.filter(i=>i>=6)).size;
  const event=s=>(s.day-1)%6;
  function quote(s){
    const bad=s.fish.filter(f=>fit(s,f%6)).length, n=s.fish.length;
    const appeal=4+s.stage*6+types(s)*3+n*1.65+s.fish.filter(f=>f>=6).length*4+
      s.sites.reduce((v,a)=>v+[.5,2.5,3][a.type],0);
    const comfort=(.22+.42*s.water/100+.36*s.food/100)*(1-.54*bad/n);
    const bonus=[s.food>=75,s.price===3,s.water>=85,types(s)>=4,stars(s)>0,has(s,2)][event(s)];
    const guests=Math.max(1,Math.round((appeal*comfort+(bonus?8:0))*
      ({3:1.24,4:1,6:.72}[s.price])*(s.aid?.65:1)));
    const cost=10+s.stage*12+n*2+Math.abs(s.temp-25)*2+(s.zones?4:0);
    const gross=guests*s.price;
    const loss=Math.max(9,14+2*n-4*s.sites.filter(a=>!a.type).length);
    return {guests,cost,gross,net:gross-cost,bad,bonus,loss};
  }
  const danger=s=>s.water<25||s.food<20;
  const fees=s=>[5+Math.ceil(s.fish.length/2),11+3*s.stage];
  const refund=f=>Math.floor(kinds[f%6].cost*.55)+(f>=6?65:0);
  const qualified=s=>s.stage===2&&s.visits>=goal&&(stars(s)>=2||types(s)===6);
  function pay(s,cost){
    if(cost>s.cash)return 'poor';
    s.cash-=cost;s.spent+=cost;return '';
  }
  function sell(s,cost){s.cash+=cost;s.sales+=cost;return ''}
  function action(s,key,i,pos){
    if(s.phase!=='prep')return 'busy';
    switch(key){
      case 'feed':case 'clean':{
        const prop=key==='feed'?'food':'water',cost=fees(s)[+(key==='clean')];
        if(s[prop]>=100)return 'enough';
        if(cost>s.cash&&s[prop]<55)s.aid=true;
        else if(pay(s,cost))return 'poor';
        s[prop]=Math.min(100,s[prop]+(prop==='food'?58:55));break;
      }
      case 'buy':
        if(kinds[i].stage>s.stage)return 'locked';
        if(s.fish.length>=cap[s.stage])return 'full';
        if(pay(s,kinds[i].cost))return 'poor';
        s.fish.push(i);if(!s.seen.includes(i))s.seen.push(i);break;
      case 'sell':
        if(s.fish.length<=1)return 'last';
        if(!s.fish.includes(i))return 'missing';
        sell(s,refund(i));s.fish.splice(s.fish.indexOf(i),1);
        if(count(s,s.nest)<2)s.eggs=0;
        break;
      case 'place':
        if(s.sites.length>=slots[s.stage])return 'noSite';
        if(pay(s,prices[i]))return 'poor';
        s.sites.push({type:i,...pos});break;
      case 'move':Object.assign(s.sites[i],pos);break;
      case 'remove':sell(s,Math.floor(prices[s.sites.splice(i,1)[0].type]/2));break;
      case 'nest':
        if(count(s,i)<2)return 'pair';
        if(s.nest!==i){s.nest=i;s.eggs=0}
        break;
      case 'build':{
        if(s.stage>=2)return 'enough';
        const [price,min,day]=projects[s.stage+1];
        if(s.visits<min||s.day<day)return 'locked';
        if(pay(s,price))return 'poor';
        s.stage++;
        if(s.stage===2){s.fish.push(5);s.seen.push(5)}
        break;
      }
      case 'temp':s.temp=Math.max(21,Math.min(29,s.temp+i));break;
      case 'zones':s.zones=!s.zones;break;
      case 'price':s.price=i;break;
      case 'open':s.phase='run';s.time=0;break;
      default:return 'missing';
    }
    return '';
  }
  function close(s){
    if(s.phase!=='run')return;
    const q=quote(s), before=s.cash+s.spent-s.sales;
    const subsidy=Math.max(0,-s.cash-q.net);
    s.cash+=q.net+subsidy;s.visits+=q.guests;
    let born=-1;
    if(!breed(s)&&++s.eggs===2){
      born=s.nest+6;s.fish.push(born);s.eggs=0;
      if(!s.seen.includes(born))s.seen.push(born);
    }
    s.warning=danger(s)?s.warning+1:0;
    s.food=Math.max(0,s.food-37);s.water=Math.max(0,s.water-q.loss);
    s.report={...q,born,subsidy,balance:s.cash-before};
    s.log.push([s.day,q.guests,s.cash-before]);if(s.log.length>7)s.log.shift();
    s.time=duration;s.phase='report';
    if(s.warning>=2)s.phase='loss';
    else if(!s.win&&qualified(s)){s.phase='won';s.win=s.day}
    else if(!s.win&&s.day>=s.limit)s.phase='loss';
  }
  function next(s){
    if(!['loss','won','report'].includes(s.phase))return;
    if(s.phase==='loss'){
      if(!s.win)s.limit=Math.max(s.limit,s.day+5);
      s.cash+=90;s.water=s.food=85;s.warning=0;
    }
    s.day++;s.phase='prep';s.time=s.sales=s.spent=0;s.report=null;s.aid=false;
  }
  function valid(s){
    const int=(n,lo=0,hi=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
    const list=(a,n,fn)=>Array.isArray(a)&&a.length<=n&&a.every(fn);
    if(!s||s.zones!==undefined&&typeof s.zones!=='boolean'||s.v!==1||!int(s.stage,0,2)||!int(s.day,1)||!int(s.limit,16)||!int(s.win,0,s.day)||
      !int(s.water,0,100)||!int(s.food,0,100)||!int(s.temp,21,29)||!int(s.eggs,0,1)||
      !int(s.nest,0,5)||!int(s.warning,0,2)||![3,4,6].includes(s.price)||![1,2,4].includes(s.speed)||
      ![s.cash,s.visits,s.spent,s.sales].every(n=>int(n))||typeof s.aid!=='boolean'||
      !Number.isFinite(s.time)||s.time<0||s.time>duration||
      !list(s.seen,12,f=>int(f,0,11))||!list(s.fish,cap[s.stage],f=>s.seen.includes(f)&&kinds[f%6].stage<=s.stage)||!s.fish.length||
      !list(s.sites,slots[s.stage],a=>a&&int(a.type,0,2)&&[a.x,a.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1))||
      !list(s.log,7,r=>list(r,3,Number.isSafeInteger)&&r.length===3))return false;
    if(['prep','run'].includes(s.phase))return s.report===null;
    const r=s.report;
    return ['won','loss','report'].includes(s.phase)&&!!r&&int(r.born,-1,11)&&
      ['guests','cost','gross','net','bad','loss','subsidy','balance'].every(k=>Number.isSafeInteger(r[k]))&&typeof r.bonus==='boolean';
  }
  return {fresh,kinds,decor,prices,stages,cap,slots,projects,goal,duration,count,has,zone,home,localTemp,fit,breed,types,stars,event,quote,danger,fees,refund,qualified,action,close,next,valid};
})();
if(typeof module!=='undefined')module.exports=Reef;
