(function(root,factory){const E=typeof module==='object'?require('./engine.js'):root.GardenEngine,L=typeof module==='object'?require('./levels.js'):root.GardenLevels;const api=factory(E,L);if(typeof module==='object')module.exports=api;else root.GardenModel=api;})(globalThis,function(E,L){
'use strict';const key='boopland-garden-klotski-v1',cache=new Map();
function daily(date){if(cache.has(date))return cache.get(date);let seed=2166136261;for(const c of date)seed=Math.imul(seed^c.charCodeAt(0),16777619);const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;};const base=L[12+Math.floor(rnd()*24)];let s=base.start.slice(),previous='';for(let j=0;j<35;j++){const list=E.moves(base,s).filter(m=>{const n=s.slice();n[m.i]=m.to;return n.join(',')!==previous&&!E.atGate(base,n);});if(!list.length)break;previous=s.join(',');const m=list[Math.floor(rnd()*list.length)];s[m.i]=m.to;}
const l={...base,id:'daily:'+date,date,start:s,book:base.book};const r=E.solve(l,s);if(r.status!=='solved')return null;l.optimal=r.path.length;l.solution=r.path;cache.set(date,l);return l;}
function level(id){if(typeof id==='number'&&Number.isInteger(id)&&id>=1&&id<=72)return L[id-1];if(typeof id==='string'&&/^daily:\d{4}-\d{2}-\d{2}$/.test(id))return daily(id.slice(6));return null;}
function blank(){return {version:1,current:1,attempts:{},best:{}};}
function parse(raw){let data;try{data=typeof raw==='string'?JSON.parse(raw):raw;}catch{return{data:blank(),damaged:true};}if(!data||data.version!==1||!data.attempts||!data.best||typeof data.attempts!=='object'||typeof data.best!=='object'||Array.isArray(data.attempts)||Array.isArray(data.best))return{data:blank(),damaged:true};const b=blank();let damaged=false;
for(const [id,history]of Object.entries(data.attempts).slice(0,90)){const l=level(/^\d+$/.test(id)?Number(id):id);if(!l||!E.replay(l,history)){damaged=true;continue;}b.attempts[id]=history;}
for(const [id,n]of Object.entries(data.best).slice(0,160)){const l=level(/^\d+$/.test(id)?Number(id):id);if(l&&Number.isSafeInteger(n)&&n>=l.optimal)b.best[id]=n;else damaged=true;}
if(level(data.current))b.current=data.current;else damaged=true;return{data:b,damaged};}
function totals(data){let done=0,stars=0;L.forEach(l=>{if(data.best[l.id]){done++;stars+=E.stars(l,data.best[l.id]);}});return{done,stars};}
return{key,daily,level,blank,parse,totals};
});
