(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TidalEngine=api;})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const VERSION=1, W=5,H=4, MAX_STOCK=60;
  const BUILDINGS=Object.freeze({
    table:{cost:40,max:3},kitchen:{cost:70,max:3},garden:{cost:50,max:3},dock:{cost:55,max:3},lantern:{cost:35,max:3},tea:{cost:80,max:3,unlock:5}
  });
  const RECIPES=[{id:'rice',fish:0,veg:1,work:1,price:10,unlock:1},{id:'fish',fish:1,veg:0,work:1,price:14,unlock:1},{id:'soup',fish:1,veg:1,work:2,price:23,unlock:4}];
  const PRICES=Object.freeze({fish:30,veg:24});
  const WEATHERS=[{id:'sun',demand:1.1,fish:0,veg:1,favorite:0},{id:'breeze',demand:1,fish:1,veg:0,favorite:1},{id:'rain',demand:.85,fish:1,veg:1,favorite:2},{id:'golden',demand:1.25,fish:0,veg:0,favorite:1}];
  const clone=x=>JSON.parse(JSON.stringify(x));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function initial(seed=Date.now()%1000000){const s={version:VERSION,seed:Math.abs(Math.floor(seed))%1000000,day:1,phase:'prep',cash:160,fish:10,veg:10,rep:62,served:0,earned:0,board:Array(20).fill(null),recipe:1,price:1,history:[],claims:[],rescues:0,endless:false,first:true};s.board[1]={type:'kitchen',level:1};s.board[5]={type:'garden',level:1};s.board[6]={type:'table',level:1};s.board[7]={type:'table',level:1};s.board[19]={type:'dock',level:1};return s;}
  function weather(s){if(s.day%7===0)return {id:'festival',demand:1.4,fish:0,veg:0,favorite:2};return WEATHERS[((s.seed%4)+s.day-1)%4];}
  function adjacent(a,b){return Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1;}
  function metrics(s){let seats=0,capacity=0,fish=0,veg=0,tea=0,lamps=0,quick=0,herbs=0,tables=0,buildings=0;
    s.board.forEach((b,i)=>{if(!b)return;buildings++;if(b.type==='table'){seats+=b.level*2+2;tables++;if(s.board.some((n,j)=>n?.type==='kitchen'&&adjacent(i,j)))quick++;lamps+=s.board.reduce((a,n,j)=>a+(n?.type==='lantern'&&adjacent(i,j)?n.level:0),0);}if(b.type==='kitchen'){capacity+=4+4*b.level;if(s.board.some((n,j)=>n?.type==='garden'&&adjacent(i,j)))herbs++;}if(b.type==='dock')fish+=b.level*2+1;if(b.type==='garden')veg+=b.level*2+1;if(b.type==='tea')tea+=b.level;});
    return {seats,capacity,fish,veg,tea,buildings,ambience:tables?Math.min(18,Math.round(lamps/tables*12)):0,quick:tables?Math.round(quick/tables*8):0,herbs:Math.min(8,herbs*4)};
  }
  const validSide=(s,i)=>Number.isInteger(i)&&!!RECIPES[i]&&s.recipe!==i&&s.day>=RECIPES[i].unlock;
  function setSide(s,i){
    if(s.phase!=='prep')return 'busy';
    if(i===-1)delete s.side;
    else if(!validSide(s,i))return 'locked';
    else s.side=i;
    return null;
  }
  function kitchenPlan(s,m,demand){
    const dishes=[s.recipe,s.side],counts=[0,0],prices=dishes.map(i=>Math.round(RECIPES[i].price*[.85,1,1.25][s.price]));
    let work=0,fish=0,veg=0,food=0,served=0,limit='demand';
    const ready=i=>fish+RECIPES[i].fish<=s.fish&&veg+RECIPES[i].veg<=s.veg;
    // Alternate the two dishes. If one runs out, the other can fill the order.
    while(served<demand){
      if(served>=m.seats){limit='seats';break;}
      const next=served%2;
      const slot=[next,1-next].find(j=>ready(dishes[j])&&work+RECIPES[dishes[j]].work<=m.capacity);
      if(slot===undefined){limit=dishes.some(ready)?'kitchen':'stock';break;}
      const r=RECIPES[dishes[slot]];
      fish+=r.fish;veg+=r.veg;work+=r.work;food+=prices[slot];counts[slot]++;served++;
    }
    return {counts,prices,work,fish,veg,food,served,limit};
  }
  function forecast(s){const m=metrics(s),w=weather(s),r=RECIPES[s.recipe],unit=Math.round(r.price*[.85,1,1.25][s.price]);
    const pair=validSide(s,s.side);
    const favorite=pair?Number([s.recipe,s.side].includes(w.favorite))/2:Number(s.recipe===w.favorite);
    const demand=Math.max(3,Math.round((9+s.day*1.1+(s.rep-60)*.12)*w.demand*[1.18,1,.78][s.price]*(pair ? .94+.18*favorite : (s.recipe===w.favorite?1.12:.94))));
    const stock=Math.min(r.fish?Math.floor(s.fish/r.fish):999,r.veg?Math.floor(s.veg/r.veg):999);
    const cooking=Math.floor(m.capacity/r.work);
    const plan=pair?kitchenPlan(s,m,demand):null;
    const served=plan?plan.served:Math.max(0,Math.min(demand,m.seats,cooking,stock));
    const missed=demand-served;
    const share=pair?(plan.counts[[s.recipe,s.side].indexOf(w.favorite)]||0)/Math.max(1,served):favorite;
    const satisfaction=clamp(Math.round(73+m.ambience+m.quick+m.herbs+[7,0,-10][s.price]+8*share-Math.min(12,missed)),15,100);
    const food=plan?plan.food:served*unit, tips=Math.floor(served*Math.max(0,satisfaction-70)/12),tea=Math.min(served,m.tea*6)*3;
    const upkeep=Math.ceil(8+m.buildings*2+s.day*.5);const revenue=food+tips+tea;
    const bonus=served>=Math.min(10+s.day,22)&&satisfaction>=85?25:0;
    const limit=plan?plan.limit:served>=demand?'demand':stock<Math.min(demand,m.seats,cooking)?'stock':m.seats<=cooking?'seats':'kitchen';
    return {day:s.day,demand,served,missed,satisfaction,unit,food,tips,tea,revenue,upkeep,profit:revenue-upkeep+bonus,bonus,limit,fish:plan?plan.fish:served*r.fish,veg:plan?plan.veg:served*r.veg,weather:w.id,recipe:s.recipe,
      ...(plan?{side:s.side,counts:plan.counts,sidePrice:plan.prices[1]}:{})};
  }
  function build(s,type,index){if(s.phase!=='prep')return 'busy';if(!Number.isInteger(index)||index<0||index>=20||!BUILDINGS[type])return 'invalid';if(s.board[index])return 'occupied';const b=BUILDINGS[type];if(s.day<(b.unlock||1))return 'locked';if(type==='dock'&&Math.floor(index/W)!==H-1)return 'shore';if(s.cash<b.cost)return 'funds';s.cash-=b.cost;s.board[index]={type,level:1};return null;}
  function upgradeCost(b){return Math.round(BUILDINGS[b.type].cost*.7)+b.level*20;}
  function upgrade(s,index){const b=s.board[index];if(s.phase!=='prep')return 'busy';if(!b)return 'invalid';if(b.level>=3)return 'maxLevel';const cost=upgradeCost(b);if(s.cash<cost)return 'funds';s.cash-=cost;b.level++;return null;}
  function invested(b){let n=BUILDINGS[b.type].cost;for(let l=1;l<b.level;l++)n+=upgradeCost({...b,level:l});return n;}
  function sell(s,index){if(s.phase!=='prep')return 'busy';const b=s.board[index];if(!b)return 'invalid';s.cash+=Math.floor(invested(b)*.6);s.board[index]=null;return null;}
  function move(s,from,to){if(s.phase!=='prep')return 'busy';if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=20||to<0||to>=20||!s.board[from])return 'invalid';if(s.board[to])return 'occupied';if(s.board[from].type==='dock'&&Math.floor(to/W)!==H-1)return 'shore';s.board[to]=s.board[from];s.board[from]=null;return null;}
  function buy(s,kind){if(s.phase!=='prep')return 'busy';if(!['fish','veg'].includes(kind))return 'invalid';const cost=PRICES[kind];if(s[kind]>MAX_STOCK-6)return 'full';if(s.cash<cost)return 'funds';s.cash-=cost;s[kind]+=6;return null;}
  function setMenu(s,recipe,price){if(s.phase!=='prep')return 'busy';if(!Number.isInteger(recipe)||!RECIPES[recipe]||RECIPES[recipe].unlock>s.day)return 'locked';if(!Number.isInteger(price)||price<0||price>2)return 'invalid';if(s.side===recipe)s.side=s.recipe;s.recipe=recipe;s.price=price;return null;}
  function open(s){if(s.phase!=='prep')return 'busy';const f=forecast(s);if(!f.served)return 'noService';s.phase='service';s.first=false;return null;}
  function settle(s){if(s.phase!=='service')return null;const f=forecast(s);s.fish-=f.fish;s.veg-=f.veg;s.cash=Math.max(0,s.cash+f.profit);s.rep=clamp(Math.round(s.rep*.65+f.satisfaction*.35),0,100);s.served+=f.served;s.earned+=f.revenue;s.history.push(f);if(s.history.length>100)s.history.shift();s.phase='report';return f;}
  function next(s){if(s.phase!=='report')return 'busy';if(s.day===14&&!s.endless){s.phase='ending';return null;}s.day++;s.phase='prep';const m=metrics(s),w=weather(s);s.fish=Math.min(MAX_STOCK,s.fish+m.fish+(m.fish?w.fish:0));s.veg=Math.min(MAX_STOCK,s.veg+m.veg+(m.veg?w.veg:0));return null;}
  function continueGame(s){if(s.phase!=='ending')return 'busy';s.endless=true;s.phase='report';return next(s);}
  function rescue(s){if(s.phase!=='prep'||s.cash>=24||s.rescues>=2)return 'unavailable';s.cash+=60;s.fish=Math.min(MAX_STOCK,s.fish+6);s.veg=Math.min(MAX_STOCK,s.veg+6);s.rescues++;return null;}
  function medals(s){return [s.served>=220,s.rep>=90,s.cash>=1200];}
  function validate(raw){try{const s=typeof raw==='string'?JSON.parse(raw):clone(raw);if(!s||s.version!==VERSION)return null;const ints={seed:[0,999999],day:[1,99999],cash:[0,1e10],fish:[0,60],veg:[0,60],rep:[0,100],served:[0,1e9],earned:[0,1e12],recipe:[0,2],price:[0,2],rescues:[0,2]};for(const [k,[min,max]]of Object.entries(ints))if(!Number.isInteger(s[k])||s[k]<min||s[k]>max)return null;if(!['prep','service','report','ending'].includes(s.phase)||typeof s.endless!=='boolean'||typeof s.first!=='boolean')return null;if(!Array.isArray(s.board)||s.board.length!==20)return null;for(let i=0;i<20;i++){const b=s.board[i];if(b===null)continue;if(!b||!BUILDINGS[b.type]||!Number.isInteger(b.level)||b.level<1||b.level>3||(b.type==='dock'&&i<15)||s.day<(BUILDINGS[b.type].unlock||1))return null;}if(RECIPES[s.recipe].unlock>s.day||(s.side!==undefined&&!validSide(s,s.side)))return null;if(!Array.isArray(s.history)||s.history.length>100||!Array.isArray(s.claims))return null;for(const f of s.history){if(!f||!['sun','rain','golden','breeze','festival'].includes(f.weather)||!Number.isInteger(f.recipe)||f.recipe<0||f.recipe>2)return null;if(f.side!==undefined&&(!validSide(f,f.side)||!Array.isArray(f.counts)||f.counts.length!==2||
      f.counts.some(n=>!Number.isInteger(n)||n<0)||f.counts[0]+f.counts[1]!==f.served||
      !Number.isInteger(f.sidePrice)||f.sidePrice<0||f.food!==f.counts[0]*f.unit+f.counts[1]*f.sidePrice))return null;
    for(const k of ['day','served','demand','satisfaction','unit','food','tips','tea','revenue','upkeep','bonus','fish','veg'])if(!Number.isFinite(f[k])||f[k]<0||f[k]>1e10)return null;if(!Number.isFinite(f.profit)||Math.abs(f.profit)>1e10)return null;}if(['report','ending'].includes(s.phase)&&s.history.at(-1)?.day!==s.day)return null;if(s.phase==='ending'&&(s.day!==14||s.endless))return null;return s;}catch{return null;}}
  return {VERSION,W,H,MAX_STOCK,BUILDINGS,PRICES,RECIPES,WEATHERS,clone,initial,weather,adjacent,metrics,forecast,build,upgradeCost,invested,upgrade,sell,move,buy,setMenu,setSide,kitchenPlan,open,settle,next,continueGame,rescue,medals,validate};
});
