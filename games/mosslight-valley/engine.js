(function (root, factory) {
  const api = factory(); if (typeof module === 'object' && module.exports) module.exports = api; else root.MossEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1, DAYS = 21;
  const crops = [
    ['radish',0,3,12,32,0,'#ed8e9d'],['carrot',0,5,24,76,0,'#edac57'],['pea',0,6,40,54,3,'#b1cd68'],['strawberry',0,7,65,88,3,'#ec6574'],
    ['tomato',1,5,30,55,3,'#e46b54'],['corn',1,7,45,85,4,'#ebd46a'],['blueberry',1,8,70,80,3,'#7d8fd0'],['melon',1,10,90,285,0,'#94ca8b'],
    ['beet',2,3,20,55,0,'#b871a8'],['eggplant',2,5,40,72,3,'#9975bb'],['grape',2,8,80,110,3,'#ac86c5'],['pumpkin',2,10,100,325,0,'#dc9450'],
    ['snowroot',3,3,18,48,0,'#d4dfd5'],['leek',3,5,35,100,0,'#a7cab4'],['frostberry',3,7,75,108,3,'#91c3d9'],['snowflower',3,9,90,280,0,'#bbace2']
  ].map(([id,season,days,cost,price,regrow,color])=>({id,season,days,cost,price,regrow,color}));
  const byCrop = Object.fromEntries(crops.map(c=>[c.id,c]));
  const prices = Object.fromEntries(crops.map(c=>[c.id,c.price]));
  Object.assign(prices,{wood:5,stone:5,copper:18,iron:34,crystal:85,berry:22,mushroom:35,herb:28,egg:42,milk:85,wool:105,carp:55,trout:90,perch:65,salmon:125,icefish:100,moonfish:240,jam:180,pickles:165,cheese:230,cloth:280,bread:80,soup:110,compost:10,relic:350});
  Object.setPrototypeOf(byCrop,null);Object.setPrototypeOf(prices,null);
  const buildings = [
    {id:'bridge',coin:250,cost:{wood:25,stone:12},need:[],reward:'bridgeReward'},
    {id:'well',coin:450,cost:{stone:25,copper:8},need:['bridge'],reward:'wellReward'},
    {id:'mill',coin:800,cost:{wood:45,copper:10},need:['bridge'],bundle:0,reward:'millReward'},
    {id:'greenhouse',coin:1500,cost:{wood:60,stone:40,iron:18},need:['well','mill'],bundle:1,reward:'greenhouseReward'},
    {id:'observatory',coin:2400,cost:{iron:30,crystal:20},need:['greenhouse'],bundle:2,reward:'observatoryReward'},
    {id:'lighthouse',coin:4000,cost:{wood:100,stone:80,crystal:30},need:['greenhouse','observatory'],bundle:3,reward:'lighthouseReward'}
  ];
  const recipes = [
    {id:'jam',out:1,cost:{berry:3},machine:'jar',days:1},
    {id:'pickles',out:1,cost:{radish:3},machine:'jar',days:1},
    {id:'cheese',out:1,cost:{milk:2},machine:'press',days:1},
    {id:'cloth',out:1,cost:{wool:2},machine:'loom',days:1},
    {id:'bread',out:2,cost:{corn:1,egg:1},machine:null,days:0},
    {id:'soup',out:1,cost:{mushroom:1,herb:1},machine:null,days:0},
    {id:'compost',out:3,cost:{berry:1,wood:2},machine:null,days:0}
  ];
  const machines = {jar:{wood:15,copper:4},press:{wood:20,iron:5},loom:{wood:25,iron:8},sprinkler:{copper:6,iron:3}};
  const animals={chicken:{price:220,produce:'egg',days:1},cow:{price:650,produce:'milk',days:2},sheep:{price:850,produce:'wool',days:3}};
  Object.setPrototypeOf(machines,null);Object.setPrototypeOf(animals,null);
  const npc = ['lina','rowan','mira','orin'];
  const favorites={lina:['herb','snowflower','strawberry'],rowan:['wood','soup','pumpkin'],mira:['moonfish','trout','crystal'],orin:['relic','crystal','cheese']};
  const milestones=[['harvest',10],['orders',5],['floor',10],['craft',10],['friend',4],['harvest',150],['floor',40],['earned',20000]];
  function create(seed=137) {
    return {version:VERSION,seed:(seed>>>0)||137,day:1,time:360,energy:100,money:320,zone:'farm',player:{x:248,y:244},
      inv:{wood:12,stone:8,berry:3,herb:2},seeds:{radish:12},plots:Array.from({length:48},()=>({tilled:false,crop:null,growth:0,water:false,fertilized:false})),
      buildings:[],machines:{},jobs:[],animals:[],fed:0,petDay:0,tool:0,rod:0,pack:0,profession:null,
      skills:{farm:0,fish:0,mine:0,forage:0},friends:Object.fromEntries(npc.map(id=>[id,{xp:0,talk:0,gift:0,story:0}])),
      bundles:[false,false,false,false],claimed:[],completedOrders:[],collections:[],mine:{floor:0,best:0,nodes:0,health:100,cache:{}},
      forage:{day:1,used:[]},stats:{harvest:0,orders:0,craft:0,fish:0,earned:0,actions:0,slept:0},log:[],won:false,endingDay:0};
  }
  function season(s){return Math.floor((s.day-1)/DAYS)%4;}
  function seasonDay(s){return (s.day-1)%DAYS+1;}
  function year(s){return Math.floor((s.day-1)/(DAYS*4))+1;}
  function hash(n){let x=n|0;x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return (x^(x>>>16))>>>0;}
  function weather(s,offset=0){const n=hash(s.seed+(s.day+offset)*97)%10;return n<3?(season({...s,day:s.day+offset})===3?'snow':'rain'):n===9?'wind':'sun';}
  function level(s,id){return Math.min(10,Math.floor(Math.sqrt(s.skills[id]/12)));}
  function maxEnergy(s){return 100+s.tool*12+level(s,'farm')*2;}
  // Mature crops can be picked immediately and do not benefit from irrigation.
  function needsWater(s,i){
    const p=s.plots[i];
    return !!p?.crop && p.growth<byCrop[p.crop].days && !isWatered(s,i);
  }
  function isWatered(s,i){return !!s.plots[i]?.water||weather(s)==='rain'||i>=36&&s.buildings.includes('greenhouse');}
  function fishWidth(s){return 24+s.rod*10+level(s,'fish');}
  function fishPosition(elapsed){return 50-Math.cos((Number.isFinite(elapsed)?Math.max(0,elapsed):0)/650)*44;}
  function fishQuality(s,position){if(!Number.isFinite(position))return 0;const radius=fishWidth(s)/2,distance=Math.abs(position-50);return distance>radius?0:Math.max(.32,1-.68*distance/radius);}
  function qty(s,id){return s.inv[id]||0;}
  function add(s,id,n){s.inv[id]=(s.inv[id]||0)+n;if(n>0&&prices[id]&&!s.collections.includes(id))s.collections.push(id);}
  function enough(s,cost){return Object.entries(cost).every(([id,n])=>qty(s,id)>=n);}
  function pay(s,cost){for(const [id,n] of Object.entries(cost))add(s,id,-n);}
  function earn(s,n){s.money+=n;s.stats.earned+=n;}
  function result(ok,key,values={}){return {ok,key,values};}
  function act(s,energy=2,time=8){if(s.time+time>1380)return result(false,'tooLate');if(s.energy<energy)return result(false,'tired');s.energy-=energy;s.time+=time;s.stats.actions++;return null;}
  function xp(s,id,n){s.skills[id]+=n;}
  function plotOpen(s,i){return Number.isInteger(i)&&i>=0&&i<48&&(i<24||i<36&&s.pack>0||i>=36&&s.buildings.includes('greenhouse'));}
  function sellPrice(s,id){const artisan=['jam','pickles','cheese','cloth'].includes(id);return Math.round((prices[id]||0)*(s.profession==='artisan'&&artisan?1.3:s.profession==='grower'&&byCrop[id]?1.2:1));}
  function order(s,index){if(index<0||index>2)return null;const sea=season(s),pool=[crops[sea*4].id,crops[sea*4+1].id,'wood','stone','berry','herb','carp','mushroom','egg'];if(s.buildings.includes('mill'))pool.push('jam','iron','milk');const id=pool[hash(s.seed+s.day*17+index*271)%pool.length],count=['wood','stone'].includes(id)?8:2+hash(s.day*7+index)%3;return {id,count,reward:Math.round((prices[id]*count)*1.65)+30,npc:npc[index%npc.length],key:s.day+':'+index};}
  function nextGoal(s){if(s.stats.harvest<1)return 'goalFirst';if(!s.buildings.includes('bridge'))return 'goalBridge';if(!s.buildings.includes('well'))return 'goalWell';if(!s.buildings.includes('mill'))return 'goalMill';if(!s.buildings.includes('greenhouse'))return 'goalGreen';if(s.bundles.some(x=>!x))return 'goalBundle';if(!s.buildings.includes('observatory'))return 'goalStars';if(!s.buildings.includes('lighthouse'))return 'goalLight';if(s.day<84)return 'goalYear';return s.won?'goalEnd':'goalCeremony';}
  function bundleCost(i){return {[crops[i*4].id]:5,[crops[i*4+1].id]:3,[['carp','trout','perch','icefish'][i]]:2};}
  function checkpoint(s){return Math.floor(s.mine.best/5)*5;}
  function mineGate(s,floor){return floor>35&&!s.buildings.includes('observatory')?'observatory':floor>25&&!s.buildings.includes('greenhouse')?'greenhouse':floor>10&&!s.buildings.includes('mill')?'mill':null;}
  function buildReady(s,b){return b.need.every(id=>s.buildings.includes(id))&&(b.bundle===undefined||s.bundles[b.bundle])&&(b.id!=='lighthouse'||s.mine.best>=40)&&(b.id!=='observatory'||Object.values(s.friends).some(f=>f.xp>=160));}
  // Batch only jobs the farmer can perform manually right now. Keep outdoor
  // and greenhouse beds separate so a scarce seed isn't spent in the wrong plot.
  function fieldRows(s) {
    if(s.zone!=='farm')return [];
    const rows=[], budget=Math.max(0,Math.floor(Math.min(s.energy,(1380-s.time)/5)));
    for(const inside of [false,true]){
      const beds=s.plots.map((_,i)=>i).filter(i=>plotOpen(s,i) && (i>=36)===inside);
      const vacant=beds.filter(i=>s.plots[i].tilled && !s.plots[i].crop);
      for(const c of crops){
        const ready=beds.filter(i=>s.plots[i].crop===c.id && s.plots[i].growth>=c.days);
        if(ready.length)rows.push({id:c.id,inside,harvest:true,beds:ready,n:Math.min(ready.length,budget)});
        // Harvest happens the morning *after* the final watered night. Crops
        // are already returned to seed on the first day of the next season.
        if(!inside && (season(s)!==c.season || seasonDay(s)+c.days>DAYS))continue;
        const count=Math.min(vacant.length,s.seeds[c.id]||0);
        if(count)rows.push({id:c.id,inside,harvest:false,beds:vacant,n:Math.min(count,budget)});
      }
    }
    return rows;
  }
  function dispatch(s,a){
    if(!a||typeof a.type!=='string')return result(false,'invalid');
    let r;const idx=a.index;
    switch(a.type){
      case 'travel':if(!['farm','village','forest','mine'].includes(a.zone))return result(false,'invalid');if(a.zone==='mine'&&!s.buildings.includes('bridge'))return result(false,'needBridge');if(s.zone!==a.zone){r=act(s,0,12);if(r)return r;s.zone=a.zone;s.player={x:248,y:244};}return result(true,'arrived',{place:a.zone});
      case 'field':{
        const row=fieldRows(s).find(r=>r.id===a.id && r.inside===a.inside && r.harvest===a.harvest);
        if(!row || !Number.isInteger(a.n) || a.n<1 || a.n>row.n)return result(false,'invalid');
        let n=0;
        for(const index of row.beds.slice(0,a.n)){
          const work=dispatch(s,{type:'plot',index,crop:row.id});
          n+=work.values.n||1;
        }
        return result(true,row.harvest?'harvested':'sown',{item:row.id,n});
      }
      case 'plot':{
        if(!plotOpen(s,idx))return result(false,'lockedPlot');const p=s.plots[idx],c=byCrop[p.crop];
        if(c&&p.growth>=c.days){r=act(s,1,5);if(r)return r;const count=p.fertilized?2:1;add(s,c.id,count);s.stats.harvest+=count;xp(s,'farm',3*count);if(c.regrow){p.growth=c.days-c.regrow;p.water=weather(s)==='rain'||idx>=36&&s.buildings.includes('greenhouse');}else Object.assign(p,{crop:null,growth:0,water:false,fertilized:false});return result(true,'harvested',{item:c.id,n:count});}
        if(!p.tilled){r=act(s,Math.max(1,3-s.tool),8);if(r)return r;p.tilled=true;return result(true,'tilled');}
        if(!p.crop){const c=byCrop[a.crop];if(!c||!(s.seeds[a.crop]>0))return result(false,'noSeed');if(c.season!==season(s)&&idx<36)return result(false,'wrongSeason');r=act(s,1,5);if(r)return r;s.seeds[c.id]--;p.crop=c.id;p.growth=0;p.water=weather(s)==='rain'||idx>=36&&s.buildings.includes('greenhouse');return result(true,'planted',{item:c.id});}
        if(!isWatered(s,idx)){r=act(s,Math.max(1,3-s.tool),6);if(r)return r;p.water=true;return result(true,'watered');}return result(false,'growing',{n:Math.max(0,c.days-p.growth)});
      }
      case 'fertilize':{if(!plotOpen(s,idx)||!s.plots[idx].tilled||s.plots[idx].fertilized)return result(false,'invalid');if(qty(s,'compost')<1)return result(false,'materials');r=act(s,1,3);if(r)return r;add(s,'compost',-1);s.plots[idx].fertilized=true;return result(true,'fertilized');}
      case 'waterAll':{if(!s.buildings.includes('well'))return result(false,'needWell');const ps=s.plots.filter((p,i)=>plotOpen(s,i)&&needsWater(s,i));if(!ps.length)return result(false,'nothing');r=act(s,Math.ceil(ps.length*.7),Math.ceil(ps.length*2));if(r)return r;ps.forEach(p=>p.water=true);return result(true,'wateredAll',{n:ps.length});}
      case 'buySeed':{const c=byCrop[a.id],n=a.n===5?5:1;if(!c||c.season!==season(s)&&!s.buildings.includes('greenhouse'))return result(false,'wrongSeason');if(s.money<c.cost*n)return result(false,'money');s.money-=c.cost*n;s.seeds[c.id]=(s.seeds[c.id]||0)+n;return result(true,'bought',{item:c.id,n});}
      case 'sell':{if(!prices[a.id])return result(false,'invalid');const n=a.all?qty(s,a.id):1;if(!n||qty(s,a.id)<n)return result(false,'nothing');add(s,a.id,-n);const value=sellPrice(s,a.id)*n;earn(s,value);return result(true,'sold',{n:value});}
      case 'forage':{if(!Number.isInteger(idx)||idx<0||idx>=12)return result(false,'invalid');if(s.forage.used.includes(idx))return result(false,'picked');r=act(s,Math.max(1,5-s.tool),14);if(r)return r;s.forage.used.push(idx);const items=['wood','berry','stone','herb','wood','mushroom','berry','stone','wood','herb','mushroom','wood'],id=items[idx];const n=id==='wood'||id==='stone'?5+s.tool:2+(level(s,'forage')>=4?1:0);add(s,id,n);xp(s,'forage',4);return result(true,'gathered',{item:id,n});}
      case 'fishStart':{if(s.fishing)return result(false,'invalid');r=act(s,6,25);if(r)return r;s.fishing={serial:s.stats.fish+s.stats.actions,season:season(s)};return result(true,'cast');}
      case 'fishFinish':{if(!s.fishing)return result(false,'invalid');const quality=Number(a.quality);if(!Number.isFinite(quality)||quality<0||quality>1)return result(false,'invalid');const f=s.fishing;delete s.fishing;if(quality<.32){xp(s,'fish',1);return result(true,'fishMiss');}const species=['carp','trout','perch','icefish'],id=species[f.season],bonus=quality>.88&&s.rod>0?'moonfish':quality>.65&&f.season===2?'salmon':null;if(bonus){add(s,id,1);add(s,bonus,1);s.stats.fish+=2;xp(s,'fish',5);return result(true,'caughtBonus',{item:id,bonus});}const n=quality>.82?2:1;add(s,id,n);s.stats.fish+=n;xp(s,'fish',5);return result(true,'caught',{item:id,n});}
      case 'mineEnter':{if(!s.buildings.includes('bridge'))return result(false,'needBridge');if(s.mine.floor)return result(false,'invalid');const floor=Number(a.floor)||1;if(!Number.isInteger(floor)||floor<1||floor>checkpoint(s)+1||floor>40)return result(false,'invalid');if(mineGate(s,floor))return result(false,'mineLocked',{item:mineGate(s,floor)});s.mine.floor=floor;s.mine.health=100;s.mine.nodes=0;return result(true,'entered',{n:floor});}
      case 'mineHit':{if(!s.mine.floor)return result(false,'invalid');if(s.mine.nodes>=4)return result(false,'cleared');const floor=s.mine.floor,risk=a.careful?0:Math.max(3,7+Math.floor(floor/5)-s.tool*2);r=act(s,a.careful?8:4,a.careful?18:10);if(r)return r;s.mine.nodes++;s.mine.health-=risk;const id=floor>=25?'crystal':floor>=10?'iron':'copper';add(s,'stone',2);add(s,id,2+(s.tool>1?1:0));if(floor%5===0&&s.mine.nodes===4&&!s.mine.cache[floor]){s.mine.cache[floor]=true;add(s,'relic',1);}xp(s,'mine',4);if(s.mine.health<=0){s.mine.floor=0;s.energy=0;return result(true,'rescued');}return result(true,'gathered',{item:id,n:2+(s.tool>1?1:0)});}
      case 'mineDown':{if(!s.mine.floor||s.mine.nodes<3)return result(false,'needMine');if(s.mine.floor>=40)return result(false,'bottom');if(mineGate(s,s.mine.floor+1))return result(false,'mineLocked',{item:mineGate(s,s.mine.floor+1)});r=act(s,2,6);if(r)return r;s.mine.best=Math.max(s.mine.best,s.mine.floor);s.mine.floor++;s.mine.best=Math.max(s.mine.best,s.mine.floor);s.mine.nodes=0;return result(true,'entered',{n:s.mine.floor});}
      case 'mineLeave':s.mine.best=Math.max(s.mine.best,s.mine.floor);s.mine.floor=0;return result(true,'safe');
      case 'build':{const b=buildings.find(x=>x.id===a.id);if(!b||s.buildings.includes(b.id))return result(false,'invalid');if(!buildReady(s,b))return result(false,'prerequisite');if(s.money<b.coin)return result(false,'money');if(!enough(s,b.cost))return result(false,'materials');s.money-=b.coin;pay(s,b.cost);s.buildings.push(b.id);return result(true,b.reward);}
      case 'machine':{const cost=machines[a.id];if(!cost)return result(false,'invalid');if((s.machines[a.id]||0)>=4)return result(false,'limit');if(!enough(s,cost))return result(false,'materials');pay(s,cost);s.machines[a.id]=(s.machines[a.id]||0)+1;return result(true,'crafted',{item:a.id});}
      case 'craft':{const recipe=recipes.find(x=>x.id===a.id);if(!recipe)return result(false,'invalid');if(recipe.machine){const slots=(s.machines[recipe.machine]||0)+(s.buildings.includes('mill')?1:0);if(s.jobs.filter(j=>j.machine===recipe.machine).length>=slots)return result(false,'noMachine');}if(!enough(s,recipe.cost))return result(false,'materials');r=act(s,1,10);if(r)return r;pay(s,recipe.cost);if(recipe.days)s.jobs.push({id:recipe.id,n:recipe.out,ready:s.day+recipe.days,machine:recipe.machine});else add(s,recipe.id,recipe.out);s.stats.craft++;return result(true,recipe.days?'processing':'crafted',{item:recipe.id});}
      case 'animal':{const info=animals[a.id];if(!info)return result(false,'invalid');if(s.animals.length>=6)return result(false,'limit');if(s.money<info.price)return result(false,'money');s.money-=info.price;s.animals.push({id:a.id,age:0,bond:0});return result(true,'newAnimal',{item:a.id});}
      case 'feed':{if(!s.animals.length||s.fed===s.day)return result(false,'nothing');const cost=s.animals.length*8;if(s.money<cost)return result(false,'money');s.money-=cost;s.fed=s.day;return result(true,'fed');}
      case 'pet':{if(!s.animals.length||s.petDay===s.day)return result(false,'nothing');r=act(s,0,8);if(r)return r;s.petDay=s.day;s.animals.forEach(v=>v.bond++);return result(true,'petted');}
      case 'talk':{if(!npc.includes(a.id))return result(false,'invalid');const f=s.friends[a.id];if(f.talk===s.day)return result(false,'talked');r=act(s,0,10);if(r)return r;f.talk=s.day;f.xp+=8;const chapter=Math.min(3,Math.floor(f.xp/80));if(chapter>f.story){f.story=chapter;earn(s,100);add(s,'herb',2);}return result(true,'dialogue_'+a.id+'_'+chapter);}
      case 'gift':{if(!npc.includes(a.id))return result(false,'invalid');const f=s.friends[a.id];if(!prices[a.item])return result(false,'invalid');if(f.gift===s.day)return result(false,'gifted');if(qty(s,a.item)<1)return result(false,'materials');add(s,a.item,-1);f.gift=s.day;const liked=favorites[a.id].includes(a.item);f.xp+=liked?24:10;return result(true,liked?'favorite':'thanks');}
      case 'order':{const o=order(s,idx);if(!o||s.completedOrders.includes(o.key))return result(false,'done');if(qty(s,o.id)<o.count)return result(false,'materials');add(s,o.id,-o.count);earn(s,o.reward);s.completedOrders.push(o.key);s.stats.orders++;s.friends[o.npc].xp+=12;return result(true,'orderDone',{n:o.reward});}
      case 'upgrade':{if(!['tool','rod','pack'].includes(a.id))return result(false,'invalid');const lv=s[a.id],max=a.id==='pack'?1:3;if(lv>=max)return result(false,'limit');const cost={wood:15*(lv+1),[lv===0?'copper':'iron']:5*(lv+1)},coin=250*(lv+1);if(s.money<coin)return result(false,'money');if(!enough(s,cost))return result(false,'materials');s.money-=coin;pay(s,cost);s[a.id]++;return result(true,'upgraded');}
      case 'profession':{if(s.profession||level(s,'farm')<5||!['grower','artisan'].includes(a.id))return result(false,'invalid');s.profession=a.id;return result(true,'specialized');}
      case 'bundle':{if(!Number.isInteger(idx)||idx<0||idx>3||s.bundles[idx])return result(false,'invalid');const cost=bundleCost(idx);if(!enough(s,cost))return result(false,'materials');pay(s,cost);s.bundles[idx]=true;earn(s,450);add(s,'crystal',5);return result(true,'bundleDone');}
      case 'claim':{const m=milestones[idx];if(!m||s.claimed.includes(idx))return result(false,'invalid');const val=m[0]==='floor'?s.mine.best:m[0]==='friend'?Object.values(s.friends).filter(f=>f.xp>=80).length:s.stats[m[0]];if(val<m[1])return result(false,'notYet');s.claimed.push(idx);earn(s,200+idx*75);return result(true,'claimed',{n:200+idx*75});}
      case 'eat':{const gain={berry:10,herb:8,bread:35,soup:55,mushroom:12}[a.id];if(!gain||qty(s,a.id)<1)return result(false,'materials');if(s.energy>=maxEnergy(s))return result(false,'full');add(s,a.id,-1);s.energy=Math.min(maxEnergy(s),s.energy+gain);return result(true,'ate',{n:gain});}
      case 'ceremony':{if(s.buildings.length<6||!s.bundles.every(Boolean)||s.day<84)return result(false,'notYet');if(s.won)return result(false,'done');s.won=true;s.endingDay=s.day;return result(true,'ending');}
      case 'sleep':{
        const prev=season(s);let harvested=0,finished=0;
        for(let i=0;i<s.plots.length;i++){const p=s.plots[i];if(p.crop&&isWatered(s,i))p.growth++;p.water=false;}
        for(const animal of s.animals){animal.age++;if(s.fed===s.day&&animal.age%animals[animal.id].days===0){const n=animal.bond>=12?2:1;add(s,animals[animal.id].produce,n);harvested+=n;}}
        s.day++;s.time=360;s.energy=maxEnergy(s);s.mine.floor=0;s.mine.health=100;s.forage={day:s.day,used:[]};s.stats.slept++;
        if(season(s)!==prev)for(let i=0;i<36;i++){const p=s.plots[i];if(p.crop&&byCrop[p.crop].season!==season(s)){s.seeds[p.crop]=(s.seeds[p.crop]||0)+1;Object.assign(p,{crop:null,growth:0,water:false,fertilized:false});}}
        s.jobs=s.jobs.filter(j=>{if(j.ready<=s.day){add(s,j.id,j.n);finished+=j.n;return false;}return true;});
        const sprinklers=(s.machines.sprinkler||0)*8;for(let i=0;i<s.plots.length;i++)if(s.plots[i].crop&&(weather(s)==='rain'||i<sprinklers||i>=36))s.plots[i].water=true;
        s.completedOrders=[];delete s.fishing;s.zone='farm';s.player={x:248,y:244};
        s.log.unshift({day:s.day,animals:harvested,products:finished,money:s.money});s.log=s.log.slice(0,12);
        return result(true,'newDay',{animals:harvested,products:finished});
      }
      default:return result(false,'invalid');
    }
  }
  function checksum(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}
  function encode(s){const data=JSON.stringify(s);return JSON.stringify({format:'mosslight-valley',version:VERSION,data,checksum:checksum(data)});}
  function validate(s){
    const integer=(v,lo=0,hi=1e9)=>Number.isInteger(v)&&v>=lo&&v<=hi;
    if(!s||s.version!==VERSION||!integer(s.day,1,1e6)||!integer(s.money)||!integer(s.seed,0,4294967295)||!integer(s.time,360,1380)||!Number.isFinite(s.energy)||s.energy<0||s.energy>200)return false;
    const base=create();for(const k of Object.keys(base))if(!(k in s))return false;
    if(!Array.isArray(s.plots)||s.plots.length!==48||!s.plots.every(p=>p&&typeof p.tilled==='boolean'&&typeof p.water==='boolean'&&typeof p.fertilized==='boolean'&&(p.crop===null||byCrop[p.crop])&&integer(p.growth,0,1e6)))return false;
    if(!s.inv||Object.entries(s.inv).some(([k,v])=>!prices[k]||!integer(v)))return false;
    if(!s.seeds||Object.entries(s.seeds).some(([k,v])=>!byCrop[k]||!integer(v)))return false;
    if(!Array.isArray(s.buildings)||new Set(s.buildings).size!==s.buildings.length||s.buildings.some(id=>!buildings.some(b=>b.id===id)))return false;
    if(!['farm','village','forest','mine'].includes(s.zone)||!s.player||!Number.isFinite(s.player.x)||!Number.isFinite(s.player.y)||s.player.x<0||s.player.x>512||s.player.y<0||s.player.y>352)return false;
    if(!Array.isArray(s.bundles)||s.bundles.length!==4||s.bundles.some(x=>typeof x!=='boolean')||!Array.isArray(s.animals)||s.animals.length>6||s.animals.some(a=>!animals[a.id]||!integer(a.age)||!integer(a.bond)))return false;
    if(Object.entries(s.machines).some(([k,v])=>!machines[k]||!integer(v,0,4))||!Array.isArray(s.jobs)||s.jobs.length>15||s.jobs.some(j=>!recipes.some(r=>r.id===j.id&&r.machine===j.machine)||!integer(j.n,1,10)||!integer(j.ready,1)))return false;
    if(!Object.keys(base.skills).every(k=>integer(s.skills[k]))||!Object.keys(base.stats).every(k=>integer(s.stats[k])))return false;
    if(!npc.every(k=>s.friends[k]&&['xp','talk','gift','story'].every(p=>integer(s.friends[k][p]))))return false;
    if(!['tool','rod'].every(k=>integer(s[k],0,3))||!integer(s.pack,0,1)||![null,'grower','artisan'].includes(s.profession))return false;
    if(!s.mine||!integer(s.mine.floor,0,40)||!integer(s.mine.best,0,40)||!integer(s.mine.nodes,0,4)||!Number.isFinite(s.mine.health)||!s.mine.cache)return false;
    if(!s.forage||!Array.isArray(s.forage.used)||s.forage.used.some(x=>!integer(x,0,11))||!Array.isArray(s.claimed)||s.claimed.some(x=>!integer(x,0,7)))return false;
    if(!Array.isArray(s.collections)||s.collections.some(x=>!prices[x])||!Array.isArray(s.completedOrders)||s.completedOrders.some(x=>typeof x!=='string'||!/^\d+:[012]$/.test(x))||!Array.isArray(s.log)||s.log.length>12||s.log.some(v=>!v||!['day','animals','products','money'].every(k=>integer(v[k])))||typeof s.won!=='boolean')return false;
    if(!integer(s.fed,0,s.day)||!integer(s.petDay,0,s.day)||!integer(s.endingDay,0,s.day)||!integer(s.forage.day,1,s.day))return false;
    if(s.fishing&&(!integer(s.fishing.serial)||!integer(s.fishing.season,0,3)))return false;
    if(!npc.every(id=>integer(s.friends[id].story,0,3)&&integer(s.friends[id].talk,0,s.day)&&integer(s.friends[id].gift,0,s.day)))return false;
    return true;
  }
  function decode(raw){try{if(typeof raw!=='string'||raw.length>200000)return null;const p=JSON.parse(raw);if(p.format!=='mosslight-valley'||p.version!==VERSION||typeof p.data!=='string'||checksum(p.data)!==p.checksum)return null;const s=JSON.parse(p.data);return validate(s)?s:null;}catch{return null;}}
  return {VERSION,DAYS,crops,byCrop,prices,buildings,recipes,machines,animals,npc,favorites,milestones,create,season,seasonDay,year,weather,level,maxEnergy,isWatered,needsWater,fishWidth,fishPosition,fishQuality,qty,enough,sellPrice,order,nextGoal,bundleCost,checkpoint,mineGate,buildReady,plotOpen,fieldRows,dispatch,encode,decode,validate,hash};
});
