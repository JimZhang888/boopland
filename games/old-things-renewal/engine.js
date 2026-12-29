(function(root){'use strict';
const TOOLS=[{radius:48,rates:[550,65,65]},{radius:35,rates:[120,510,65]},{radius:42,rates:[85,70,520]}];
const LIMITS=[100,105,115,110,115,100,115,105,120,90,90,95,100,100,105,105,110,115,100,105,105,110,115,110,105,110,125];
// J = cut and fit, P = restore the faded glaze, S = emboss the owner's mark.
// Coordinates follow details in the drawings, including the nine legacy masks.
const plans=[
 ['J',185,320,330,320,283,243],['P',205,207,281,222,356,237],['S',224,264,279,167,327,273],
 ['J',177,176,326,178,403,249],['P',207,236,271,248,341,232],['S',233,186,288,245,351,188],
 ['JP',204,164,294,142,362,184],['JS',243,211,352,219,291,313],['PS',217,270,296,157,376,274],
 ['J',213,201,299,257,388,199],['P',214,240,301,180,387,243],['S',217,218,303,263,384,216],
 ['JP',197,204,300,241,405,203],['PS',229,168,291,260,370,180],['JS',217,259,299,210,386,261],
 ['PJ',207,186,291,261,384,181],['JPS',216,199,302,270,384,199],['PJS',217,225,302,149,376,222],
 ['PS',205,253,298,166,390,246],['JP',212,186,299,267,389,187],['JS',222,233,300,158,379,229],
 ['PJS',213,213,299,269,384,207],['JPS',209,228,299,155,387,227],['PJ',206,214,294,274,391,214],
 ['JS',210,257,298,178,392,254],['PS',208,217,296,267,390,215],['JPS',213,229,299,153,378,232]
];
const count=plans.length,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const queue=d=>[d,9+(d*4+1)%9,18+(d*7+2)%9];
const customer=id=>(id+Math.floor(id/9))%3;
const mark=s=>(s.id*2+Math.floor(s.id/3)+(s.mode==='day'?1:s.mode==='atelier'?s.variant:0))%3;
const tasks=s=>s.mode==='atelier'?(s.variant%2?'PJS':'JPS'):s.mode==='day'?plans[s.id][0].replace('S','')+'S':plans[s.id][0];
const phase=s=>s.done?'done':s.step===0?'wash':tasks(s)[s.step-1];
function sites(id){const a=plans[id];return [1,3,5].map(i=>({x:a[i],y:a[i+1]}));}
function initial(id,points,mode='free',variant=0){
 const practice=mode==='atelier';
 const cells=points.map((p,i)=>{
  if(practice)return {x:p.x,y:p.y,v:[0,0,0]};
  const n=((i*73+id*139)%101)/100;
  const v=[65+Math.round(n*35),Math.sin(p.x*.027+id)+Math.cos(p.y*.031-id)>.05?65+Math.round(n*35):0,Math.sin(p.x*.019-p.y*.025+id)>.2?55+Math.round(n*35):0];
  if(mode==='day')for(let k=0;k<3;k++)v[k]=k===customer(id)?60+Math.round(n*40):0;
  else if(id>=9){
   // Tarnish on the rim, a spill down the middle or clay dried in bands.
   const r=Math.hypot(p.x-300,p.y-215);
   v[0]=Math.round(v[0]*(id%3===0?.5:1));
   v[1]=[r>104,Math.abs(p.x-325+45*Math.sin(p.y*.03))<48,Math.cos((p.y+p.x*.3)/20)>0][id%3]?68+Math.round(n*32):0;
   v[2]=r<64||Math.sin((p.x+p.y)*.03+id)>.65?69:0;
  }
  return {x:p.x,y:p.y,v};
 });
 return {id,mode,variant,elapsed:0,started:practice,done:false,failed:false,cells,step:practice?1:0,work:[0,0,0],errors:0};
}
function total(s){let n=0;for(const c of s.cells)n+=c.v[0]+c.v[1]+c.v[2];return n;}
function remaining(s){const a=[0,0,0];s.cells.forEach(c=>c.v.forEach((v,i)=>a[i]+=v));return a;}
function progress(s,base){
 if(s.done)return 100;
 const weight=tasks(s).length,cleaning=s.mode==='atelier'?0:2;
 const portion=s.step?cleaning+s.step-1+s.work.reduce((a,b)=>a+b,0)/3:2*(1-total(s)/base);
 return clamp(Math.floor(portion*100/(cleaning+weight)),0,99);
}
function stroke(s,x,y,tool,dt){
 if(s.step||s.done||s.failed||!Number.isInteger(tool)||!TOOLS[tool]||!Number.isFinite(x+y+dt)||dt<=0)return 0;
 const t=TOOLS[tool];let removed=0;
 for(const c of s.cells){
  const dx=c.x-x,dy=c.y-y;if(dx*dx+dy*dy>t.radius*t.radius)continue;
  const f=1-.55*Math.sqrt(dx*dx+dy*dy)/t.radius;
  for(let k=0;k<3;k++){
   const before=c.v[k];if(!before)continue;
   let rate=t.rates[k];if(k===1&&c.v[0]>20)rate*=.45;if(k===2&&(c.v[0]>20||c.v[1]>20))rate*=.35;
   c.v[k]=Math.max(0,before-rate*f*Math.min(dt,.08));if(c.v[k]<4)c.v[k]=0;removed+=before-c.v[k];
  }
 }
 if(removed)s.started=true;return removed;
}
function advance(s,dt,base){
 if(s.done||s.failed||!Number.isFinite(dt))return;
 if(s.started)s.elapsed+=clamp(dt,0,.1);
 if(s.mode==='commission'&&s.elapsed>=LIMITS[s.id]){s.elapsed=LIMITS[s.id];s.failed=true;return;}
 if(!s.step&&total(s)<=base*.018){s.cells.forEach(c=>c.v=[0,0,0]);s.step=1;s.started=true;}
}
// Six bijections keep the original cutouts legible. Glazes use a different layout.
function match(s,i){
 if(s.mode!=='atelier')return (i+1+s.id%2)%3;
 const paint=phase(s)==='P';
 const orientation=(s.variant>=3)!==paint?2:1;
 return (i*orientation+s.variant+s.id+(paint?1:0))%3;
}
const pressWindow=s=>s.mode==='atelier'?[.42+s.variant*.12,1+s.variant*.12]:[.48+.1*(s.id%3),1.46-.12*Math.floor(s.id/9)];
function repair(s,index,choice,strength){
 const p=phase(s);
 if(s.failed||s.done||!s.step||![0,1,2].includes(index)||![0,1,2].includes(choice)||!Number.isFinite(strength)||s.work[index]>=1)return 'skip';
 if(choice!==(p==='S'?mark(s):match(s,index))){s.errors++;return 'mismatch';}
 if(p==='S'){
  const [lo,hi]=pressWindow(s);
  if(strength<lo||strength>hi){s.errors++;return strength<lo?'early':'late';}
  s.work.fill(1);
 }else if(p==='J')s.work[index]=1;
 else s.work[index]=clamp(s.work[index]+clamp(strength,0,.22),0,1);
 if(s.work.every(n=>n===1)){
  s.step++;s.work.fill(0);
  if(s.step>tasks(s).length)s.done=true;
  return s.done?'done':'next';
 }
 return s.work[index]===1?'fit':'paint';
}
function restore(raw,fresh){
 if(!raw||raw.id!==fresh.id||!Array.isArray(raw.values)||raw.values.length!==fresh.cells.length)return fresh;
 if(!raw.values.every(v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&n>=0&&n<=100)))return fresh;
 if(!Number.isFinite(raw.elapsed)||raw.elapsed<0||raw.elapsed>864000||!['free','commission','day','atelier'].includes(raw.mode))return fresh;
 if(raw.mode==='atelier'&&(!Number.isInteger(raw.variant)||raw.variant<0||raw.variant>5||!raw.step))return fresh;
 const length=tasks(raw).length;
 // Pre-upgrade completed jobs have no repair fields. Their awards stay earned.
 const step=raw.step===undefined?(raw.done===true?length+1:0):raw.step;
 const work=raw.work===undefined?[0,0,0]:raw.work;
 if(!Number.isInteger(step)||step<0||step>length+1||!Array.isArray(work)||work.length!==3||
  !work.every(n=>Number.isFinite(n)&&n>=0&&n<=1)||work.every(n=>n===1))return fresh;
 if((step===0||step>length||tasks(raw)[step-1]==='S')&&work.some(Boolean))return fresh;
 if(step&&raw.values.some(v=>v.some(Boolean)))return fresh;
 if(step===length+1&&raw.done!==true)return fresh;
 if(step&&tasks(raw)[step-1]!=='P'&&work.some(n=>n!==0&&n!==1))return fresh;
 fresh.cells.forEach((c,i)=>{c.v=raw.values[i].map((v,k)=>Math.min(v,c.v[k]));});
 fresh.variant=raw.mode==='atelier'?raw.variant:0;fresh.mode=raw.mode;fresh.elapsed=raw.elapsed;fresh.started=raw.started===true||!!step||raw.elapsed>0;
 fresh.step=step;fresh.work=step?work.slice():[0,0,0];fresh.errors=Number.isSafeInteger(raw.errors)&&raw.errors>=0?raw.errors:0;
 fresh.done=step===length+1&&raw.done===true;
 fresh.failed=fresh.mode==='commission'&&!fresh.done&&(raw.failed===true||fresh.elapsed>=LIMITS[fresh.id]);
 return fresh;
}
function pack(s){return {id:s.id,mode:s.mode,variant:s.variant,elapsed:s.elapsed,started:s.started,done:s.done,failed:s.failed,step:s.step,work:s.work.slice(),errors:s.errors,values:s.cells.map(c=>c.v.map(v=>Math.round(v*100)/100))};}
const api={TOOLS,LIMITS,initial,total,remaining,progress,stroke,advance,restore,pack,count,plans,queue,customer,mark,tasks,phase,sites,match,pressWindow,repair};
if(typeof module!=='undefined')module.exports=api;else root.RenewalEngine=api;
})(typeof window==='undefined'?globalThis:window);
