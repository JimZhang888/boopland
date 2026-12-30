(function(root){
'use strict';
const LIMIT=240, SIZE=18, types=['house','wall','path','pond','tree','flower','bench','lamp','rock'];
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const num=(n,d,a,b)=>Number.isFinite(n)?clamp(n,a,b):d;
function cleanObject(o,id){
 if(!o||!types.includes(o.type))return null;
 const r={id,type:o.type,x:num(o.x,9,0,SIZE),y:num(o.y,9,0,SIZE),w:num(o.w,2,.5,8),d:num(o.d,2,.5,8),h:num(o.h,1.8,.5,4),roof:num(o.roof,0,0,2)|0,pitch:num(o.pitch,1,.25,2.5),variant:num(o.variant,0,0,2)|0,rot:num(o.rot,0,0,3)|0};
 r.x=clamp(r.x,r.w/2,SIZE-r.w/2);r.y=clamp(r.y,r.d/2,SIZE-r.d/2);
 if(o.type==='wall'||o.type==='path')r.points=(Array.isArray(o.points)?o.points:[]).slice(0,150).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(p=>p.map(v=>clamp(v,0,SIZE)));
 if(r.points&&r.points.length<2)r.points=[[r.x-.5,r.y],[r.x+.5,r.y]];
 return r;
}
function cleanScene(s){const used=new Set();let next=1;return {name:typeof s?.name==='string'?s.name.slice(0,40):'',theme:num(s?.theme,0,0,5)|0,objects:(Array.isArray(s?.objects)?s.objects:[]).slice(0,LIMIT).map(o=>{let id=Number.isSafeInteger(o?.id)&&o.id>0?o.id:next;while(used.has(id))id=++next;used.add(id);next=Math.max(next,id+1);return cleanObject(o,id);}).filter(Boolean)};}
function make(type,x,y,extra={}){return cleanObject({type,x,y,w:1,d:1,...extra},1);}
function starter(){const s={name:'',theme:0,objects:[
 make('house',7.5,6,{w:3.3,d:2.7,h:2.1}),make('house',10.2,6.5,{w:1.8,d:2,h:2.8,roof:1,variant:1}),
 make('path',9,11,{points:[[8,8],[8.4,10],[11,12],[11,16]]}),make('path',6,10,{points:[[8.4,10],[5.5,11],[3,10.5]]}),
 make('pond',12.8,10,{w:3.5,d:2.5}),make('wall',5,8,{points:[[3.5,5],[3.5,9],[5,9]],variant:0}),
 make('tree',4,4,{variant:0,h:2.3}),make('tree',12.5,5,{variant:1,h:2.3}),make('tree',14.8,7,{variant:2,h:1.8}),make('tree',4.3,12,{variant:0}),make('tree',14,13,{variant:1}),
 make('flower',6,9.5),make('flower',6.8,9.6,{variant:1}),make('bench',11.7,12.2,{w:1.6,d:.6}),make('lamp',9.4,9),make('rock',14.4,9.5),make('flower',12,13,{variant:2})]};return cleanScene(s);}
function decode(raw){try{const x=JSON.parse(raw);if(x?.version!==1||!Array.isArray(x.slots)||x.slots.length!==4)throw Error();return {ok:true,active:num(x.active,0,0,3)|0,slots:x.slots.map(s=>s===null?null:cleanScene(s))};}catch{return {ok:false,active:0,slots:[starter(),null,null,null]};}}
function encode(slots,active){return JSON.stringify({version:1,active,slots:slots.map(s=>s?cleanScene(s):null)});}
function distance(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);}
function nearRoad(scene,x,y,r=1.2){return scene.objects.some(o=>o.type==='path'&&o.points.some((p,i)=>i&&distance([x,y],o.points[i-1],p)<r));}
function connections(scene){const h=scene.objects.filter(o=>o.type==='house'),links=[];for(let i=0;i<h.length;i++)for(let j=i+1;j<h.length;j++){const a=h[i],b=h[j],dx=Math.max(0,Math.abs(a.x-b.x)-(a.w+b.w)/2),dy=Math.max(0,Math.abs(a.y-b.y)-(a.d+b.d)/2);if(Math.hypot(dx,dy)<1.25&&Math.hypot(a.x-b.x,a.y-b.y)>.1)links.push([a,b]);}return links;}
// Clip the drawn polyline to the union of elliptical ponds. Contiguous
// wet segments share a single deck, even at bends or overlapping ponds.
function crossings(scene,path) {
  if(path.type!=='path'||!path.variant)return [];
  const ponds=scene.objects.filter(o=>o.type==='pond'),spans=[];
  if(!ponds.length)return spans;
  for(let i=1;i<path.points.length;i++){
    const [x,y]=path.points[i-1],dx=path.points[i][0]-x,dy=path.points[i][1]-y;
    if(!dx&&!dy)continue;
    const wet=[];
    for(const pond of ponds){
      const a=(x-pond.x)*2/pond.w,b=(y-pond.y)*2/pond.d;
      const u=dx*2/pond.w,v=dy*2/pond.d;
      const r=u*u+v*v,t=a*u+b*v,disc=t*t-r*(a*a+b*b-1);
      if(disc<=1e-9)continue;
      const start=Math.max(0,(-t-Math.sqrt(disc))/r),end=Math.min(1,(-t+Math.sqrt(disc))/r);
      if(end-start>1e-6)wet.push([start,end]);
    }
    wet.sort((a,b)=>a[0]-b[0]);
    const point=t=>[x+t*dx,y+t*dy];
    for(let j=0;j<wet.length;j++){
      let [start,end]=wet[j];
      while(j+1<wet.length&&wet[j+1][0]<=end+1e-7)end=Math.max(end,wet[++j][1]);
      const p=point(start),last=spans.at(-1)?.at(-1);
      if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<1e-6)spans.at(-1).push(point(end));
      else spans.push([p,point(end)]);
    }
  }
  return spans;
}
class Editor{
 constructor(scene=starter()){this.scene=cleanScene(scene);this.past=[];this.future=[];}
 transaction(fn){const before=clone(this.scene);fn(this.scene);this.scene=cleanScene(this.scene);return this.commit(before);}
 commit(before){this.scene=cleanScene(this.scene);if(JSON.stringify(before)===JSON.stringify(this.scene))return false;this.past.push(clone(before));if(this.past.length>60)this.past.shift();this.future=[];return true;}
 add(o){if(this.scene.objects.length>=LIMIT)return false;return this.transaction(s=>s.objects.push({...o,id:Math.max(0,...s.objects.map(o=>o.id))+1}));}
 update(id,patch){return this.transaction(s=>{const o=s.objects.find(o=>o.id===id);if(o)Object.assign(o,patch);});}
 remove(id){return this.transaction(s=>s.objects=s.objects.filter(o=>o.id!==id));}
 undo(){if(!this.past.length)return false;this.future.push(clone(this.scene));this.scene=this.past.pop();return true;}
 redo(){if(!this.future.length)return false;this.past.push(clone(this.scene));this.scene=this.future.pop();return true;}
 move(id,dx,dy){return this.transaction(s=>{const o=s.objects.find(o=>o.id===id);if(!o)return;if(o.points){const xs=o.points.map(p=>p[0]),ys=o.points.map(p=>p[1]);dx=clamp(dx,-Math.min(...xs),SIZE-Math.max(...xs));dy=clamp(dy,-Math.min(...ys),SIZE-Math.max(...ys));o.points=o.points.map(p=>[p[0]+dx,p[1]+dy]);}o.x+=dx;o.y+=dy;});}
 rotate(id){return this.transaction(s=>{const o=s.objects.find(o=>o.id===id);if(!o)return;o.rot=(o.rot+1)%4;[o.w,o.d]=[o.d,o.w];if(o.points){const cx=o.points.reduce((a,p)=>a+p[0],0)/o.points.length,cy=o.points.reduce((a,p)=>a+p[1],0)/o.points.length;const pts=o.points.map(p=>[cx-(p[1]-cy),cy+(p[0]-cx)]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const dx=Math.min(0,SIZE-Math.max(...xs))-Math.min(0,Math.min(...xs)),dy=Math.min(0,SIZE-Math.max(...ys))-Math.min(0,Math.min(...ys));o.points=pts.map(p=>[p[0]+dx,p[1]+dy]);}});}
}
const api={LIMIT,SIZE,types,clone,clamp,make,cleanObject,cleanScene,starter,decode,encode,distance,nearRoad,connections,crossings,Editor};
if(typeof module!=='undefined')module.exports=api;else root.PaperDiorama=api;
})(typeof window!=='undefined'?window:globalThis);
