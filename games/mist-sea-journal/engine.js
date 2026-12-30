(function(root){
'use strict';
const W=12,H=8,ports=[[1,1],[9,1],[1,6],[10,6]],shoals=[[3,1],[4,3],[7,2],[10,3],[2,5],[4,6],[7,5],[9,7]];
const land=new Set(['0,0','1,0','5,1','5,2','8,0','9,0','11,2','0,4','3,4','3,5','5,7','8,6','8,7','11,7']);
const shapes=[[1,1],[2,1],[2,2],[1,3]];
const fish=Array.from({length:16},(_,id)=>({id,w:shapes[id%4][0],h:shapes[id%4][1],value:20+Math.floor(id/4)*6+[0,7,18,35][id%4]}));
const region=(x,y)=>(y>=4?2:0)+(x>=6?1:0),water=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<W&&y>=0&&y<H&&!land.has(x+','+y);
const at=(list,s)=>list.some(([x,y])=>s.x===x&&s.y===y),night=s=>s.hour>=18||s.hour<6,cap=s=>30+s.upgrades.tank*12,rows=s=>3+s.upgrades.hold,hullCap=s=>24+s.upgrades.lamp*8;
function fresh(){return {v:1,x:1,y:1,day:1,hour:6,fuel:30,hull:24,coins:0,upgrades:{tank:0,hold:0,lamp:0,net:0},cargo:[],pending:null,seen:[],visited:[0],sold:0,earned:0,casts:[0,0,0,0,0,0,0,0],chapter:0,won:false,rescues:0,turns:0};}
function path(s,x,y){if(!water(x,y))return [];const q=[[[s.x,s.y]]],seen=new Set([s.x+','+s.y]);for(let i=0;i<q.length;i++){let p=q[i],[a,b]=p[p.length-1];if(a===x&&b===y)return p.slice(1);for(let [dx,dy]of [[0,-1],[1,0],[0,1],[-1,0]]){let nx=a+dx,ny=b+dy,k=nx+','+ny;if(water(nx,ny)&&!seen.has(k)){seen.add(k);q.push([...p,[nx,ny]]);}}}return [];}
// The hook bites after four sea hours. Its species depends on light at
// that instant, even if the crew has sailed to another fishing ground.
function bait(s){
  return s.cargo.filter(f=>f.id%4===0).sort((a,b)=>value(a)-value(b))[0];
}
function lineFish(s){
  const hook=s.line||{x:s.x,y:s.y,age:0};
  const hour=(s.hour+4-hook.age+24)%24;
  const deep=hook.deep??(s.upgrades.net>0);
  return region(hook.x,hook.y)*4+(night({hour})?3:deep?2:1);
}
function castLine(s){
  if(s.line||s.pending||!at(shoals,s)||!s.hull||!s.fuel)return false;
  const f=bait(s);if(!f)return false;
  s.cargo.splice(s.cargo.indexOf(f),1);
  s.line={x:s.x,y:s.y,age:0,deep:s.upgrades.net>0};
  return true;
}
function pullLine(s){
  const hook=s.line;
  if(!hook||hook.age<4||s.pending||!s.hull||!s.fuel||hook.x!==s.x||hook.y!==s.y)return false;
  s.pending={id:lineFish(s),rot:false,age:hook.age-4};
  delete s.line;return true;
}
function tick(s,n){if(s.line&&(s.line.age+=n)>=8)delete s.line;s.turns+=n;s.hour+=n;while(s.hour>=24){s.hour-=24;s.day++;}s.cargo.forEach(f=>f.age+=n);}
function cost(s,x,y){let r=region(x,y),dark=night(s),fog=r===3||dark;return {fuel:r===2?2:1,hull:Math.max(0,(r===1?1:0)+(fog?2:0)-s.upgrades.lamp)};}
function move(s,x,y){if(s.pending||s.fuel<=0||s.hull<=0||Math.abs(s.x-x)+Math.abs(s.y-y)!==1||!water(x,y))return false;let c=cost(s,x,y);if(s.fuel<c.fuel)return false;s.x=x;s.y=y;s.fuel-=c.fuel;s.hull=Math.max(0,s.hull-c.hull);tick(s,1);let r=region(x,y);if(!s.visited.includes(r))s.visited.push(r);return true;}
function forecast(s,route){let a=JSON.parse(JSON.stringify(s));for(let [x,y]of route)if(!move(a,x,y))break;return {fuel:s.fuel-a.fuel,hull:s.hull-a.hull,hours:a.turns-s.turns,safe:a.turns-s.turns===route.length&&a.hull>0};}
function catchFish(s){if(s.pending||!at(shoals,s)||s.hull<=0||s.fuel<1)return null;let r=region(s.x,s.y),slot=r*2+(night(s)?1:0),n=s.casts[slot]++,k=night(s)?[3,0,1,2][n%4]:n%(s.upgrades.net?3:2);if(k===2&&!s.upgrades.net)k=1;let id=r*4+k;s.fuel--;s.hull=Math.max(0,s.hull-cost(s,s.x,s.y).hull);tick(s,s.upgrades.net===2?1:2);if(s.hull===0)return null;s.pending={id,rot:false,age:0};return id;}
function dimensions(f){return f.rot?[fish[f.id].h,fish[f.id].w]:[fish[f.id].w,fish[f.id].h];}
function fits(s,f,x,y){let [w,h]=dimensions(f);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+w>5||y+h>rows(s))return false;return !s.cargo.some(g=>{let [a,b]=dimensions(g);return x<g.x+a&&x+w>g.x&&y<g.y+b&&y+h>g.y;});}
function place(s,x,y){if(!s.pending||!fits(s,s.pending,x,y))return false;let f={...s.pending,x,y};s.cargo.push(f);if(!s.seen.includes(f.id))s.seen.push(f.id);s.pending=null;return true;}
function pack(s){if(!s.pending)return false;for(let rot of [s.pending.rot,!s.pending.rot]){s.pending.rot=rot;for(let y=0;y<rows(s);y++)for(let x=0;x<5;x++)if(place(s,x,y))return true;}return false;}
const value=f=>Math.max(1,Math.floor(fish[f.id].value*Math.max(.4,1-f.age/90)));
function sell(s){if(!at(ports,s)||s.pending)return 0;let v=s.cargo.reduce((a,f)=>a+value(f),0);s.sold+=s.cargo.length;s.earned+=v;s.coins+=v;s.cargo=[];return v;}
function rest(s){if(!at(ports,s)||s.pending)return false;delete s.line;s.day++;s.hour=6;s.fuel=cap(s);s.hull=hullCap(s);s.cargo.forEach(f=>f.age+=8);return true;}
const price=(s,key)=>[55,100][s.upgrades[key]];
function upgrade(s,key){if(!at(ports,s)||!Object.hasOwn(s.upgrades,key)||s.upgrades[key]>=2||s.coins<price(s,key))return false;s.coins-=price(s,key);s.upgrades[key]++;return true;}
function ready(s){return [s.sold>=4,s.visited.length===4,s.seen.length>=8,Object.values(s.upgrades).reduce((a,b)=>a+b,0)>=3,[3,7,11,15].every(i=>s.seen.includes(i)),true][s.chapter];}
function claim(s){if(!at(ports,s)||!ready(s)||s.won||(s.chapter===5&&(s.x!==1||s.y!==1)))return false;if(s.chapter===5)s.won=true;else{s.coins+=[45,70,90,80,100][s.chapter];s.chapter++;}return true;}
function rescue(s){s.x=1;s.y=1;s.pending=null;s.cargo=[];s.coins=Math.max(0,s.coins-20);s.rescues++;rest(s);}
function wait(s){if(s.pending||s.hull<=0)return false;tick(s,1);if(!at(ports,s))s.hull=Math.max(0,s.hull-cost(s,s.x,s.y).hull);return true;}
function deserialize(raw){if(!raw)return {state:fresh(),status:'new'};try{let s=JSON.parse(raw);const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;if(s.v!==1||!water(s.x,s.y)||!int(s.day,1,1e7)||!int(s.hour,0,23)||!s.upgrades||!['tank','hold','lamp','net'].every(k=>int(s.upgrades[k],0,2))||!int(s.fuel,0,cap(s))||!int(s.hull,0,hullCap(s))||!['coins','sold','earned','rescues','turns'].every(k=>int(s[k],0,1e9))||!int(s.chapter,0,5)||typeof s.won!=='boolean'||!Array.isArray(s.casts)||s.casts.length!==8||!s.casts.every(n=>int(n,0,1e9)))throw Error();for(let [key,max]of [['seen',15],['visited',3]])if(!Array.isArray(s[key])||!s[key].every(n=>int(n,0,max))||new Set(s[key]).size!==s[key].length)throw Error();if(s.line!==undefined&&(!s.line||!at(shoals,s.line)||!int(s.line.age,0,7)||typeof s.line.deep!=='boolean'||s.line.deep&&!s.upgrades.net))delete s.line;
let validFish=f=>f&&int(f.id,0,15)&&typeof f.rot==='boolean'&&int(f.age,0,1e9);if(!Array.isArray(s.cargo)||s.cargo.length>25)throw Error();let copy={...s,cargo:[]};for(let f of s.cargo){if(!validFish(f)||!fits(copy,f,f.x,f.y))throw Error();copy.cargo.push(f);}if(s.pending!==null&&!validFish(s.pending))throw Error();return {state:s,status:'loaded'};}catch{return {state:fresh(),status:'corrupt'};}}
const E={W,H,ports,shoals,land,fish,region,water,at,night,cap,rows,hullCap,fresh,path,cost,move,forecast,castLine,pullLine,bait,lineFish,catchFish,dimensions,fits,place,pack,value,sell,rest,price,upgrade,ready,claim,rescue,wait,deserialize};if(typeof module!=='undefined')module.exports=E;else root.MistSea=E;
})(typeof window==='undefined'?globalThis:window);
